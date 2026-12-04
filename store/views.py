from decimal import Decimal
from calendar import monthrange
from datetime import date as date_type, datetime, timedelta

from django.contrib import messages
from django.conf import settings
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import user_passes_test
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from django.db import transaction
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.utils.dateparse import parse_date, parse_time
from django.utils import timezone

from .forms import CatalogProductForm, CheckoutForm, ClientForm, ClientRegistrationForm, CustomDesignRequestForm, OwnerAvailabilityForm, RentalForm, TaskForm, WeddingPackageOptionForm
from .models import Appointment, CartItem, Client, ClientMessage, ClientNotification, CustomDesignRequest, Order, OrderItem, OwnerAvailability, OwnerNotification, OwnerUnavailable, Product, Rental, Task, WeddingPackageImage, WeddingPackageOption, WeddingPackageReservation


def staff_required(view):
    return user_passes_test(lambda user: user.is_staff, login_url='login')(view)


def customer_required(view):
    return user_passes_test(lambda user: user.is_authenticated and not user.is_staff, login_url='login')(view)


def notify_owner(message, link):
    OwnerNotification.objects.create(message=message, link=link)


def calculate_delivery_fee(latitude, longitude):
    from math import asin, cos, radians, sin, sqrt
    lat1, lon1, lat2, lon2 = map(radians, (
        settings.BOUTIQUE_DELIVERY_LATITUDE, settings.BOUTIQUE_DELIVERY_LONGITUDE,
        float(latitude), float(longitude),
    ))
    straight_km = 2 * 6371 * asin(sqrt(
        sin((lat2 - lat1) / 2) ** 2 + cos(lat1) * cos(lat2) * sin((lon2 - lon1) / 2) ** 2
    ))
    estimated_road_km = Decimal(str(straight_km * 1.3))
    fee = (estimated_road_km * Decimal(str(settings.DELIVERY_FEE_PER_KM))).quantize(Decimal('0.01'))
    return estimated_road_km, fee


def available_appointment_times(day):
    bookings = list(Appointment.objects.filter(date=day, status__in=('Pending', 'Confirmed')).values_list('time', flat=True))
    unavailable = list(OwnerUnavailable.objects.filter(date=day))
    schedules = list(OwnerAvailability.objects.filter(date=day))
    return [slot['value'] for slot in appointment_time_slots(day, bookings, unavailable, schedules) if slot['available']]


def add_calendar_months(day, months):
    month_index = day.month - 1 + months
    year = day.year + month_index // 12
    month = month_index % 12 + 1
    return day.replace(year=year, month=month, day=min(day.day, monthrange(year, month)[1]))


@customer_required
def appointment_availability_view(request):
    try:
        selected_day = parse_date(request.GET.get('date', '')) if request.GET.get('date') else None
        if selected_day:
            year, month = selected_day.year, selected_day.month
        elif request.GET.get('month'):
            year, month = (int(part) for part in request.GET['month'].split('-', 1))
            date_type(year, month, 1)
        else:
            today = timezone.localdate()
            year, month = today.year, today.month
    except (ValueError, TypeError):
        return JsonResponse({'error': 'Invalid calendar date.'}, status=400)

    first = date_type(year, month, 1)
    last = date_type(year, month, monthrange(year, month)[1])
    appointments = Appointment.objects.filter(
        date__range=(first, last), status__in=('Pending', 'Confirmed')
    ).values_list('date', 'time')
    bookings_by_day = {}
    for booked_day, booked_time in appointments:
        bookings_by_day.setdefault(booked_day, []).append(booked_time)
    unavailable_by_day = {}
    for block in OwnerUnavailable.objects.filter(date__range=(first, last)):
        unavailable_by_day.setdefault(block.date, []).append(block)
    availability_by_day = {}
    for schedule in OwnerAvailability.objects.filter(date__range=(first, last)):
        availability_by_day.setdefault(schedule.date, []).append(schedule)

    states = {}
    for day_number in range(1, last.day + 1):
        day = date_type(year, month, day_number)
        if day < timezone.localdate():
            state = 'past'
        else:
            times = appointment_time_slots(day, bookings_by_day.get(day, []), unavailable_by_day.get(day, []), availability_by_day.get(day, []))
            state = 'available' if any(slot['available'] for slot in times) else 'unavailable'
        states[day.isoformat()] = state

    selected_times = []
    if selected_day and first <= selected_day <= last:
        selected_times = [
            {'value': slot['value'].strftime('%H:%M'), 'available': slot['available']}
            for slot in appointment_time_slots(
                selected_day,
                bookings_by_day.get(selected_day, []),
                unavailable_by_day.get(selected_day, []),
                availability_by_day.get(selected_day, []),
            )
        ]
    return JsonResponse({'days': states, 'times': selected_times})


def appointment_time_slots(day, bookings, unavailable, schedules):
    if day < timezone.localdate():
        return []
    current_time = timezone.localtime().time() if day == timezone.localdate() else None
    owner_off_all_day = any(block.start_time is None and block.end_time is None for block in unavailable)
    slots = {}
    for schedule in schedules:
        start = datetime.combine(day, schedule.start_time)
        schedule_end = datetime.combine(day, schedule.end_time)
        while start + timedelta(hours=1) <= schedule_end:
            end = start + timedelta(hours=1)
            if current_time and start.time() <= current_time:
                start = end
                continue
            booked = any(start < datetime.combine(day, booked_at) + timedelta(hours=1)
                         and end > datetime.combine(day, booked_at) for booked_at in bookings)
            blocked = owner_off_all_day or any(
                block.start_time is not None and
                start < datetime.combine(day, block.end_time) and
                end > datetime.combine(day, block.start_time)
                for block in unavailable
            )
            slots[start.time()] = not booked and not blocked
            start = end
    return [{'value': slot, 'available': available} for slot, available in sorted(slots.items())]


def login_view(request):
    if request.user.is_authenticated:
        return redirect('dashboard' if request.user.is_staff else 'client_account')
    if request.method == 'POST':
        username = request.POST.get('username', '').strip()
        account_type = request.POST.get('account_type', 'client')
        user = authenticate(request, username=username, password=request.POST.get('password'))
        if user is not None and account_type in ('admin', 'client') and user.is_staff == (account_type == 'admin'):
            login(request, user)
            return redirect('dashboard' if user.is_staff else 'client_account')
        if user is not None and account_type in ('admin', 'client'):
            messages.error(request, 'This account does not match the selected login type.')
        else:
            messages.error(request, 'The username or password is incorrect.')
    return render(request, 'login.html')


def register_view(request):
    if request.user.is_authenticated:
        return redirect('dashboard' if request.user.is_staff else 'client_account')
    form = ClientRegistrationForm(request.POST or None)
    if request.method == 'POST' and form.is_valid():
        with transaction.atomic():
            user = form.save()
            Client.objects.create(
                user=user,
                name=form.cleaned_data['name'],
                email=form.cleaned_data['email'],
                phone=form.cleaned_data['phone'],
                address=form.cleaned_data['address'],
            )
            notify_owner(f"New client registered: {form.cleaned_data['name']}", reverse('clients'))
        login(request, user)
        return redirect('client_account')
    return render(request, 'register.html', {'form': form})


def logout_view(request):
    logout(request)
    return redirect('login')


@customer_required
def client_account_view(request):
    client = get_object_or_404(Client, user=request.user)
    context = {
        'client': client,
        'appointments': Appointment.objects.filter(client=client).order_by('-date', '-time'),
        'rentals': Rental.objects.filter(client=client).select_related('product', 'fitting_appointment').order_by('-requested_on'),
        'orders': Order.objects.filter(client=client).prefetch_related('items').order_by('-created_at'),
        'client_notifications': ClientNotification.objects.filter(client=client, is_read=False, created_at__gte=timezone.now() - timedelta(days=30)),
        'client_notification_count': ClientNotification.objects.filter(client=client, is_read=False, created_at__gte=timezone.now() - timedelta(days=30)).count(),
        'delivery_rate': settings.DELIVERY_FEE_PER_KM,
        'origin_latitude': settings.BOUTIQUE_DELIVERY_LATITUDE,
        'origin_longitude': settings.BOUTIQUE_DELIVERY_LONGITUDE,
    }
    return render(request, 'client_account.html', context)


@customer_required
@require_POST
def account_cancellation_request_view(request):
    client = get_object_or_404(Client, user=request.user)
    if client.cancellation_status == 'Pending':
        messages.info(request, 'Your account cancellation request is already waiting for review.')
    elif client.cancellation_status == 'Approved':
        messages.error(request, 'This account cancellation has already been approved.')
    else:
        client.cancellation_status = 'Pending'
        client.cancellation_requested_at = timezone.now()
        client.save(update_fields=['cancellation_status', 'cancellation_requested_at'])
        notify_owner(f'{client.name} requested cancellation of their client account.', reverse('clients'))
        messages.success(request, 'Your account cancellation request was sent to the boutique for review.')
    return redirect('client_account')


@staff_required
@require_POST
def account_cancellation_decision_view(request, client_id):
    client = get_object_or_404(Client, pk=client_id)
    action = request.POST.get('action')
    if client.cancellation_status != 'Pending' or action not in ('approve', 'decline'):
        messages.error(request, 'That account cancellation request is no longer pending.')
        return redirect('clients')
    if action == 'approve':
        client.cancellation_status = 'Approved'
        client.save(update_fields=['cancellation_status'])
        if client.user_id:
            client.user.is_active = False
            client.user.save(update_fields=['is_active'])
        ClientNotification.objects.create(client=client, message='Your account cancellation request was approved.')
        messages.success(request, f'{client.name}\'s account cancellation was approved.')
    else:
        client.cancellation_status = 'Declined'
        client.save(update_fields=['cancellation_status'])
        ClientNotification.objects.create(client=client, message='Your account cancellation request was declined. Your account remains active.')
        messages.success(request, f'{client.name}\'s account cancellation was declined.')
    return redirect('clients')


@staff_required
@require_POST
def rental_cancellation_decision_view(request, rental_id):
    rental = get_object_or_404(Rental.objects.select_related('client'), pk=rental_id)
    action = request.POST.get('action')
    if not rental.cancellation_requested_at or action not in ('approve', 'decline'):
        messages.error(request, 'That rental cancellation request is no longer pending.')
        return redirect('rentals')
    if action == 'approve':
        rental.status = 'Cancelled'
        rental.cancellation_requested_at = None
        rental.cancellation_decision = 'Approved'
        text = f'Your rental cancellation for {rental.product.title} was approved.'
    else:
        rental.cancellation_requested_at = None
        rental.cancellation_decision = 'Declined'
        text = f'Your rental cancellation request for {rental.product.title} was declined. Your reservation remains active.'
    rental.save(update_fields=['status', 'cancellation_requested_at', 'cancellation_decision'])
    ClientNotification.objects.create(client=rental.client, message=text, rental=rental)
    messages.success(request, f'Rental cancellation request {"approved" if action == "approve" else "declined"}.')
    return redirect('rentals')


@staff_required
@require_POST
def order_cancellation_decision_view(request, order_id):
    order = get_object_or_404(Order.objects.select_related('client'), pk=order_id)
    action = request.POST.get('action')
    if order.status != 'Cancellation requested' or action not in ('approve', 'decline'):
        messages.error(request, 'That order cancellation request is no longer pending.')
        return redirect('clients')
    if action == 'approve':
        order.status = 'Cancelled'
        text = f'Your cancellation request for order #{order.pk} was approved.'
    else:
        order.status = order.cancellation_previous_status or 'Pending'
        text = f'Your cancellation request for order #{order.pk} was declined. The order is active again.'
    order.cancellation_previous_status = ''
    order.save(update_fields=['status', 'cancellation_previous_status'])
    ClientNotification.objects.create(client=order.client, message=text, order=order)
    messages.success(request, f'Order cancellation request {"approved" if action == "approve" else "declined"}.')
    return redirect('clients')


@customer_required
def client_catalog_view(request):
    return render(request, 'client_catalog.html', {'products': Product.objects.filter(is_active=True).order_by('title')})


@customer_required
def custom_design_request_view(request):
    client = get_object_or_404(Client, user=request.user)
    if request.method != 'POST':
        return redirect('client_catalog')
    try:
        date = parse_date(request.POST.get('date', ''))
        time = parse_time(request.POST.get('time', ''))
    except ValueError:
        date = time = None
    form = CustomDesignRequestForm(request.POST, request.FILES)
    if not date or not time or not form.is_valid():
        messages.error(request, 'Upload your design image and choose an available fitting date and time.')
        return redirect('client_catalog')
    if time not in available_appointment_times(date):
        messages.error(request, 'That fitting slot is no longer available. Please choose another date and time.')
        return redirect('client_catalog')
    with transaction.atomic():
        appointment = Appointment.objects.create(
            client=client, service='Personal design fitting', date=date, time=time,
        )
        design_request = form.save(commit=False)
        design_request.client = client
        design_request.fitting_appointment = appointment
        design_request.save()
    notify_owner(
        f'Custom design request from {client.name}; fitting requested for {date:%b} {date.day} at {time:%I:%M %p}.',
        reverse('products'),
    )
    messages.success(request, 'Your design and fitting request was sent to the boutique.')
    return redirect('client_catalog')


@customer_required
def appointment_request_view(request):
    client = get_object_or_404(Client, user=request.user)
    if request.method == 'POST':
        service = request.POST.get('service', '')
        try:
            date = parse_date(request.POST.get('date', ''))
            time = parse_time(request.POST.get('time', ''))
        except ValueError:
            date = time = None
        if service not in ('Fitting / measurement', 'Consultation') or not date or not time:
            messages.error(request, 'Choose a service, date, and time.')
        elif time not in available_appointment_times(date):
            messages.error(request, 'That date or time is no longer available. Please select another open slot.')
        else:
            Appointment.objects.create(client=client, service=service, date=date, time=time)
            notify_owner(
                f'Appointment request from {client.name} for {date:%b} {date.day} at {time:%I:%M %p}',
                reverse('appointments'),
            )
            messages.success(request, 'Your appointment request was sent. It will appear here once the boutique confirms it.')
            return redirect('client_account')
    return render(request, 'appointment_request.html')


@customer_required
def rental_request_view(request, product_id):
    try:
        client = get_object_or_404(Client, user=request.user)
        product = get_object_or_404(Product, pk=product_id, is_active=True)
        if not product.is_available_for_rent:
            messages.error(request, 'This item is not currently available for rental.')
            return redirect('client_catalog')

        form_error = None
        if request.method == 'POST':
            try:
                date = parse_date(request.POST.get('date', ''))
                time = parse_time(request.POST.get('time', ''))
            except ValueError:
                date = time = None

            fulfillment_method = request.POST.get('fulfillment_method', 'Pickup')
            fulfillment_date = parse_date(request.POST.get('fulfillment_date', ''))
            fulfillment_time = parse_time(request.POST.get('fulfillment_time', ''))
            event_date = parse_date(request.POST.get('event_date', ''))
            use_condition = request.POST.get('use_condition', '')
            delivery_address = request.POST.get('delivery_address', '').strip() if fulfillment_method == 'Delivery' else ''
            delivery_fee = Decimal('0.00')
            delivery_coordinates_valid = True

            if fulfillment_method == 'Delivery':
                try:
                    latitude = Decimal(request.POST.get('delivery_latitude', ''))
                    longitude = Decimal(request.POST.get('delivery_longitude', ''))
                    if not (-90 <= latitude <= 90 and -180 <= longitude <= 180):
                        raise ValueError
                    _, delivery_fee = calculate_delivery_fee(latitude, longitude)
                except (ValueError, ArithmeticError):
                    delivery_coordinates_valid = False

            today = timezone.localdate()
            min_event_date = today + timedelta(days=90 if use_condition == 'First use' else 7)

            if fulfillment_method not in {'Pickup', 'Delivery'}:
                form_error = 'Please choose Pickup or Delivery for the rental.'
            elif use_condition not in {'First use', 'Already used'}:
                form_error = 'Please choose whether the garment request is First use or Already used.'
            elif not event_date or event_date < min_event_date:
                form_error = (
                    'First use rentals must be reserved at least 3 months before the event date.'
                    if use_condition == 'First use'
                    else 'Already used rentals must be reserved at least 1 week before the event date.'
                )
            elif not fulfillment_date or fulfillment_date < today or not fulfillment_time:
                form_error = 'Please choose a valid pickup or delivery date and time.'
            elif fulfillment_method == 'Delivery' and (not delivery_address or not delivery_coordinates_valid):
                form_error = 'Please enter a delivery address and allow location access to calculate shipping.'
            elif not date or not time or date < today:
                form_error = 'Please choose an available fitting date and time.'
            else:
                raw_slots = available_appointment_times(date)
                available_times = [
                    slot['value'] if isinstance(slot, dict) else slot.strftime('%H:%M')
                    for slot in raw_slots
                    if (not isinstance(slot, dict) or slot.get('available'))
                ]
                if time.strftime('%H:%M') not in available_times:
                    form_error = 'That fitting time is no longer available. Please choose another time.'
                else:
                    try:
                        with transaction.atomic():
                            appointment = Appointment.objects.create(
                                client=client,
                                service='Fitting',
                                date=date,
                                time=time,
                                notes=f'Fitting for rental: {product.title} ({use_condition}, needed {event_date})',
                                status='Pending',
                            )
                            Rental.objects.create(
                                client=client,
                                product=product,
                                fitting_appointment=appointment,
                                price=product.rental_price or product.price,
                                fulfillment_method=fulfillment_method,
                                delivery_address=delivery_address,
                                delivery_fee=delivery_fee,
                                pickup_date=fulfillment_date,
                                fulfillment_time=fulfillment_time,
                                event_date=event_date,
                                use_condition=use_condition,
                                status='Pending',
                            )
                        try:
                            notify_owner(
                                f'{client.name} requested to rent "{product.title}" ({use_condition}, {fulfillment_method} on {fulfillment_date:%b %d, %Y} at {fulfillment_time:%I:%M %p}, event {event_date:%b %d, %Y}) with a fitting on {date:%b %d, %Y} at {time:%I:%M %p}.',
                                reverse('rentals'),
                            )
                        except Exception:
                            pass
                        messages.success(request, 'Rental and fitting request sent. Track status updates from your account.')
                        return redirect('client_account')
                    except Exception as db_exc:
                        form_error = f'Database save error: {db_exc}'

        if form_error:
            messages.error(request, form_error)

        return render(request, 'rental_request.html', {
            'client': client,
            'product': product,
            'delivery_address': client.address,
            'delivery_rate': settings.DELIVERY_FEE_PER_KM,
            'origin_latitude': settings.BOUTIQUE_DELIVERY_LATITUDE,
            'origin_longitude': settings.BOUTIQUE_DELIVERY_LONGITUDE,
            'form_error': form_error,
        })
    except Exception as view_exc:
        import traceback
        from django.http import HttpResponse
        return HttpResponse(f'<pre>View Error:\n{traceback.format_exc()}</pre>', status=500)

@customer_required
@require_POST
def rental_cancellation_request_view(request, rental_id):
    rental = get_object_or_404(Rental, pk=rental_id, client__user=request.user)
    if not rental.can_request_cancellation:
        messages.error(request, 'Cancellation requests are unavailable within two days of pickup or after the rental is closed.')
        return redirect('client_account')
    rental.cancellation_requested_at = timezone.now()
    rental.cancellation_decision = 'Pending'
    rental.save(update_fields=['cancellation_requested_at', 'cancellation_decision'])
    pickup_text = f' Pickup date: {rental.pickup_date:%b} {rental.pickup_date.day}.' if rental.pickup_date else ''
    notify_owner(f'{rental.client.name} requested cancellation of {rental.product.title}.{pickup_text}', reverse('rentals'))
    messages.success(request, 'Your cancellation request was sent to the boutique for review.')
    return redirect('client_account')


def _change_collection_method(request, item):
    if request.method != 'POST':
        return redirect('client_account')
    method = request.POST.get('fulfillment_method')
    address = request.POST.get('delivery_address', '').strip()
    if method not in ('Pickup', 'Delivery'):
        messages.error(request, 'Choose store pickup or delivery.')
        return redirect('client_account')
    if method == 'Delivery' and not address:
        messages.error(request, 'Enter the delivery address.')
        return redirect('client_account')
    changed = method != item.fulfillment_method or (method == 'Delivery' and address != item.delivery_address)
    if not changed:
        messages.info(request, 'Your collection method is already up to date.')
        return redirect('client_account')
    delivery_fee = Decimal('0.00')
    if method == 'Delivery':
        try:
            latitude = Decimal(request.POST.get('delivery_latitude', ''))
            longitude = Decimal(request.POST.get('delivery_longitude', ''))
            if not (-90 <= latitude <= 90 and -180 <= longitude <= 180):
                raise ValueError
            _, delivery_fee = calculate_delivery_fee(latitude, longitude)
        except (ValueError, ArithmeticError):
            messages.error(request, 'Allow location access to calculate the PHP 20 per km delivery fee.')
            return redirect('client_account')
    previous_fee = item.delivery_fee
    item.fulfillment_method = method
    item.delivery_address = address if method == 'Delivery' else ''
    item.delivery_fee = delivery_fee
    update_fields = ['fulfillment_method', 'delivery_address', 'delivery_fee']
    if isinstance(item, Order):
        item.total = item.total - previous_fee + delivery_fee
        update_fields.append('total')
    item.save(update_fields=update_fields)
    item_name = item.product.title if isinstance(item, Rental) else f'order #{item.pk}'
    update_text = f' with an estimated shipping fee of PHP {delivery_fee}' if method == 'Delivery' else ''
    notify_owner(f'{item.client.name} changed collection for {item_name} to {item.get_fulfillment_method_display()}{update_text}.', reverse('rentals' if isinstance(item, Rental) else 'clients'))
    messages.success(request, 'Your collection preference was updated. The boutique will confirm any delivery fee.')
    return redirect('client_account')


@customer_required
def update_rental_collection_view(request, rental_id):
    rental = get_object_or_404(Rental, pk=rental_id, client__user=request.user)
    if rental.status in ('Returned', 'Cancelled') or rental.is_returned:
        messages.error(request, 'The collection method can no longer be changed for this rental.')
        return redirect('client_account')
    return _change_collection_method(request, rental)


@customer_required
def update_order_collection_view(request, order_id):
    order = get_object_or_404(Order, pk=order_id, client__user=request.user)
    if order.status not in ('Pending', 'Confirmed', 'Preparing'):
        messages.error(request, 'The collection method can no longer be changed for this order.')
        return redirect('client_account')
    return _change_collection_method(request, order)


@customer_required
@require_POST
def order_action_view(request, order_id):
    order = get_object_or_404(Order, pk=order_id, client__user=request.user)
    action = request.POST.get('action')
    if action == 'cancel' and order.status in ('Pending', 'Confirmed', 'Preparing'):
        order.cancellation_previous_status = order.status
        order.status = 'Cancellation requested'
        order.save(update_fields=['status', 'cancellation_previous_status'])
        notify_owner(f'{order.client.name} requested cancellation of order #{order.pk}. Please approve or reject it in Orders.', reverse('clients'))
        messages.success(request, f'Cancellation request for order #{order.pk} was sent to the boutique.')
    elif action == 'received' and order.status in ('Delivered', 'Picked up'):
        order.status = 'Received'
        order.cancellation_previous_status = ''
        order.save(update_fields=['status', 'cancellation_previous_status'])
        notify_owner(f'{order.client.name} confirmed receipt of order #{order.pk}.', reverse('clients'))
        messages.success(request, f'Order #{order.pk} marked as received.')
    elif action == 'refund' and order.status in ('Delivered', 'Picked up', 'Received', 'Completed'):
        order.status = 'Refund requested'
        order.save(update_fields=['status'])
        notify_owner(f'{order.client.name} requested a refund for order #{order.pk}.', reverse('clients'))
        messages.success(request, f'Refund request for order #{order.pk} was sent to the boutique.')
    else:
        messages.error(request, 'That action is not available for this order status.')
    return redirect('client_account')


@customer_required
@require_POST
def dismiss_client_notification_view(request, notification_id):
    notification = get_object_or_404(ClientNotification, pk=notification_id, client__user=request.user)
    notification.is_read = True
    notification.save(update_fields=['is_read'])
    return redirect('client_account')


@customer_required
@require_POST
def mark_client_notifications_read_view(request):
    client = get_object_or_404(Client, user=request.user)
    ClientNotification.objects.filter(
        client=client,
        is_read=False,
        created_at__gte=timezone.now() - timedelta(days=30),
    ).update(is_read=True)
    return JsonResponse({'ok': True})


@customer_required
def add_to_cart_view(request, product_id):
    if request.method != 'POST':
        return redirect('client_catalog')
    client = get_object_or_404(Client, user=request.user)
    product = get_object_or_404(Product, pk=product_id, is_active=True)
    if not product.available_for_sale:
        messages.error(request, 'This item is not currently for sale.')
        return redirect('client_catalog')
    item, created = CartItem.objects.get_or_create(client=client, product=product)
    if not created:
        item.quantity += 1
        item.save(update_fields=['quantity'])
    messages.success(request, f'{product.title} was added to your cart.')
    return redirect('client_cart')


@customer_required
def client_cart_view(request):
    client = get_object_or_404(Client, user=request.user)
    items = CartItem.objects.filter(client=client).select_related('product')
    total = sum((item.product.price * item.quantity for item in items), Decimal('0.00'))
    return render(request, 'client_cart.html', {
        'items': items,
        'total': total,
        'checkout_form': CheckoutForm(initial={'delivery_address': client.address}),
        'delivery_rate': settings.DELIVERY_FEE_PER_KM,
        'origin_latitude': settings.BOUTIQUE_DELIVERY_LATITUDE,
        'origin_longitude': settings.BOUTIQUE_DELIVERY_LONGITUDE,
    })


@customer_required
def remove_cart_item_view(request, item_id):
    if request.method == 'POST':
        get_object_or_404(CartItem, pk=item_id, client__user=request.user).delete()
    return redirect('client_cart')


@customer_required
def checkout_view(request):
    if request.method != 'POST':
        return redirect('client_cart')
    client = get_object_or_404(Client, user=request.user)
    checkout_form = CheckoutForm(request.POST)
    if not checkout_form.is_valid():
        items = CartItem.objects.filter(client=client).select_related('product')
        total = sum((item.product.price * item.quantity for item in items), Decimal('0.00'))
        return render(request, 'client_cart.html', {
            'items': items,
            'total': total,
            'checkout_form': checkout_form,
            'delivery_rate': settings.DELIVERY_FEE_PER_KM,
            'origin_latitude': settings.BOUTIQUE_DELIVERY_LATITUDE,
            'origin_longitude': settings.BOUTIQUE_DELIVERY_LONGITUDE,
        })
    fulfillment = checkout_form.cleaned_data['fulfillment_method']
    scheduled_date = parse_date(request.POST.get('scheduled_date', ''))
    scheduled_time = parse_time(request.POST.get('scheduled_time', ''))
    if not scheduled_date or not scheduled_time or scheduled_date < timezone.localdate():
        messages.error(request, 'Choose a valid delivery or pickup date and time.')
        return redirect('client_cart')
    delivery_address = checkout_form.cleaned_data['delivery_address'].strip() if fulfillment == 'Delivery' else ''
    delivery_fee = Decimal('0.00')
    if fulfillment == 'Delivery':
        try:
            latitude = Decimal(request.POST.get('delivery_latitude', ''))
            longitude = Decimal(request.POST.get('delivery_longitude', ''))
            if not (-90 <= latitude <= 90 and -180 <= longitude <= 180):
                raise ValueError
            _, delivery_fee = calculate_delivery_fee(latitude, longitude)
        except (ValueError, ArithmeticError):
            messages.error(request, 'Allow location access to calculate the PHP 20 per km delivery fee, then place your order again.')
            return redirect('client_cart')
    with transaction.atomic():
        items = list(CartItem.objects.filter(client=client).select_related('product'))
        if not items:
            messages.error(request, 'Your cart is empty.')
            return redirect('client_cart')
        if any(not item.product.is_active or not item.product.available_for_sale for item in items):
            messages.error(request, 'An item in your cart is no longer for sale. Remove it before placing the order.')
            return redirect('client_cart')
        subtotal = sum((item.product.price * item.quantity for item in items), Decimal('0.00'))
        total = subtotal + delivery_fee
        order = Order.objects.create(
            client=client,
            total=total,
            delivery_address=delivery_address,
            fulfillment_method=fulfillment,
            delivery_fee=delivery_fee,
            scheduled_date=scheduled_date,
            scheduled_time=scheduled_time,
        )
        OrderItem.objects.bulk_create([
            OrderItem(order=order, product=item.product, product_title=item.product.title,
                      quantity=item.quantity, unit_price=item.product.price)
            for item in items
        ])
        CartItem.objects.filter(client=client).delete()
    notify_owner(
        f'New purchase order from {client.name} for PHP {total}; '
        f'{fulfillment.lower()} requested for {scheduled_date:%b} {scheduled_date.day} '
        f'at {scheduled_time:%I:%M %p}.',
        reverse('clients'),
    )
    messages.success(request, 'Your order was placed. Payment is cash on delivery.')
    return redirect('client_account')


@staff_required
def dashboard_view(request):
    context = {
        'total_appointments': Appointment.objects.filter(date=timezone.localdate()).count(),
        'active_rentals': Rental.objects.filter(is_returned=False).count(),
        'total_products': Product.objects.count(),
        'total_clients': Client.objects.count(),
        'today_appointments': Appointment.objects.filter(date=timezone.localdate()).order_by('time')[:3],
        'upcoming_rentals': Rental.objects.filter(is_returned=False).order_by('due_date')[:3],
    }
    return render(request, 'home.html', context)


@staff_required
def product_catalog_view(request):
    if request.method == 'POST':
        form = CatalogProductForm(request.POST, request.FILES)
        if form.is_valid():
            form.save()
            messages.success(request, 'The item was added to the catalog.')
            return redirect('products')
    else:
        form = CatalogProductForm()
    archived = request.GET.get('show_archived') == '1'
    products = Product.objects.filter(is_active=not archived)
    return render(request, 'catalog.html', {
        'products': products,
        'design_requests': CustomDesignRequest.objects.select_related('client', 'fitting_appointment').order_by('-created_at')[:20] if not archived else [],
        'form': form,
        'open_add_form': request.GET.get('add') == '1' or form.errors,
        'show_archived': archived,
    })


@staff_required
def product_edit_view(request, product_id):
    product = get_object_or_404(Product, pk=product_id)
    form = CatalogProductForm(request.POST or None, request.FILES or None, instance=product)
    if request.method == 'POST' and form.is_valid():
        form.save()
        messages.success(request, 'Catalog item information was updated.')
        return redirect('products')
    return render(request, 'product_edit.html', {'form': form, 'product': product})


@staff_required
@require_POST
def remove_catalog_item_view(request, product_id):
    product = get_object_or_404(Product, pk=product_id, is_active=True)
    product.is_active = False
    product.save(update_fields=['is_active'])
    messages.success(request, f'{product.title} was moved to the catalog archive.')
    return redirect('products')


@staff_required
@require_POST
def restore_catalog_item_view(request, product_id):
    product = get_object_or_404(Product, pk=product_id, is_active=False)
    product.is_active = True
    product.save(update_fields=['is_active'])
    messages.success(request, f'{product.title} was restored to the catalog.')
    return redirect('products')


@staff_required
@require_POST
def permanently_delete_catalog_item_view(request, product_id):
    product = get_object_or_404(Product, pk=product_id, is_active=False)
    title = product.title
    product.delete()
    messages.success(request, f'{title} was permanently deleted from the catalog archive.')
    return redirect(f"{reverse('products')}?show_archived=1")


@staff_required
def appointments_view(request):
    today = timezone.localdate()
    selected_day = parse_date(request.GET.get('date', '')) or today
    calendar_view = request.GET.get('view', 'month')
    if calendar_view not in ('day', 'week', 'month'):
        calendar_view = 'month'
    if calendar_view == 'day':
        range_start = range_end = selected_day
    elif calendar_view == 'week':
        range_start = selected_day - timedelta(days=(selected_day.weekday() + 1) % 7)
        range_end = range_start + timedelta(days=6)
    else:
        month_start = selected_day.replace(day=1)
        month_end = selected_day.replace(day=monthrange(selected_day.year, selected_day.month)[1])
        range_start = month_start - timedelta(days=(month_start.weekday() + 1) % 7)
        range_end = month_end + timedelta(days=(5 - month_end.weekday()) % 7)

    if request.method == 'POST':
        schedule_id = request.POST.get('schedule_id')
        instance = get_object_or_404(OwnerAvailability, pk=schedule_id) if schedule_id else None
        form = OwnerAvailabilityForm(request.POST, instance=instance)
        if form.is_valid():
            form.save()
            messages.success(request, 'Availability saved. Clients can now see these appointment slots.')
            return redirect(f"{reverse('appointments')}?date={form.cleaned_data['date'].isoformat()}&view={calendar_view}")
    else:
        form = OwnerAvailabilityForm(initial={'date': selected_day})
    appointments = Appointment.objects.select_related('client').filter(
        date__range=(range_start, range_end),
    ).order_by('date', 'time')
    calendar_appointments = [{
        'date': item.date.isoformat(),
        'time': item.time.strftime('%H:%M'),
        'client': item.client.name,
        'service': item.service,
        'status': item.status,
    } for item in appointments]
    calendar_availability = {}
    for schedule in OwnerAvailability.objects.filter(date__range=(range_start, range_end)):
        calendar_availability.setdefault(schedule.date.isoformat(), []).append({
            'id': schedule.pk,
            'start': schedule.start_time.strftime('%H:%M'),
            'end': schedule.end_time.strftime('%H:%M'),
        })
    return render(request, 'appointments.html', {
        'appointments': appointments,
        'schedule_form': form,
        'calendar_appointments': calendar_appointments,
        'calendar_availability': calendar_availability,
        'calendar_date': selected_day.isoformat(),
        'calendar_view': calendar_view,
        'calendar_start': range_start.isoformat(),
        'calendar_end': range_end.isoformat(),
    })


@staff_required
def rentals_view(request):
    if request.method == 'POST':
        form = RentalForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, 'Rental saved successfully.')
            return redirect('rentals')
    else:
        form = RentalForm()
    return render(request, 'rentals.html', {
        'rentals': Rental.objects.select_related('client', 'product').order_by('-requested_on'),
        'pending_rental_cancellations': Rental.objects.filter(cancellation_requested_at__isnull=False).select_related('client', 'product').order_by('cancellation_requested_at'),
        'form': form,
    })


@staff_required
def rental_edit_view(request, rental_id):
    rental = get_object_or_404(Rental, pk=rental_id)
    form = RentalForm(request.POST or None, instance=rental)
    if request.method == 'POST' and form.is_valid():
        form.save()
        messages.success(request, 'Rental updated successfully.')
        return redirect('rentals')
    return render(request, 'rental_edit.html', {'form': form, 'rental': rental})


@staff_required
@require_POST
def rental_delete_view(request, rental_id):
    rental = get_object_or_404(Rental, pk=rental_id)
    rental.delete()
    messages.success(request, 'Rental transaction deleted.')
    return redirect('rentals')


@staff_required
def clients_view(request):
    if request.method == 'POST':
        form = ClientForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, 'Client saved successfully.')
            return redirect('clients')
    else:
        form = ClientForm()
    query = request.GET.get('q', '').strip()
    clients = Client.objects.all().order_by('name')
    if query:
        clients = clients.filter(name__icontains=query)
    return render(request, 'clients.html', {
        'clients': clients, 'form': form, 'query': query, 'open_client_form': bool(form.errors),
        'pending_account_cancellations': Client.objects.filter(cancellation_status='Pending').order_by('cancellation_requested_at'),
        'pending_order_cancellations': Order.objects.filter(status='Cancellation requested').select_related('client').order_by('created_at'),
    })


@staff_required
def wedding_packages_owner_view(request):
    package_id = request.POST.get('package_id') if request.method == 'POST' else None
    instance = get_object_or_404(WeddingPackageOption, pk=package_id) if package_id else None
    form = WeddingPackageOptionForm(request.POST or None, instance=instance)
    if request.method == 'POST' and form.is_valid():
        package = form.save()
        for image in request.FILES.getlist('images'):
            WeddingPackageImage.objects.create(package=package, image=image)
        messages.success(request, 'Wedding package saved.')
        return redirect('owner_wedding_packages')
    return render(request, 'owner_wedding_packages.html', {
        'form': form, 'packages': WeddingPackageOption.objects.prefetch_related('images').all(),
        'reservations': WeddingPackageReservation.objects.select_related('client', 'package', 'appointment').order_by('-created_at')[:50],
    })


@staff_required
@require_POST
def wedding_package_delete_view(request, package_id):
    package = get_object_or_404(WeddingPackageOption, pk=package_id)
    if package.reservations.exists():
        package.is_active = False
        package.save(update_fields=['is_active'])
        messages.success(request, 'Package removed from the client brochure. Existing reservations were kept in the records.')
    else:
        package.delete()
        messages.success(request, 'Wedding package deleted.')
    return redirect('owner_wedding_packages')


@customer_required
def client_wedding_packages_view(request):
    packages = WeddingPackageOption.objects.filter(is_active=True).prefetch_related('images')
    color = request.GET.get('color', '').strip()
    colors = WeddingPackageOption.objects.filter(is_active=True).values_list('color', flat=True).distinct().order_by('color')
    if color:
        packages = packages.filter(color__iexact=color)
    return render(request, 'client_wedding_packages.html', {
        'packages': packages, 'colors': colors, 'selected_color': color,
    })


@customer_required
@require_POST
def wedding_package_reservation_view(request, package_id):
    client = get_object_or_404(Client, user=request.user)
    package = get_object_or_404(WeddingPackageOption, pk=package_id, is_active=True)
    event_date = parse_date(request.POST.get('event_date', ''))
    appointment_date = parse_date(request.POST.get('date', ''))
    appointment_time = parse_time(request.POST.get('time', ''))
    notes = request.POST.get('notes', '').strip()
    if not event_date or event_date < timezone.localdate():
        messages.error(request, 'Choose a valid future wedding date.')
    elif not appointment_date or not appointment_time or appointment_time not in available_appointment_times(appointment_date):
        messages.error(request, 'Choose an available appointment time for your package consultation.')
    else:
        with transaction.atomic():
            appointment = Appointment.objects.create(
                client=client, service=f'Wedding package consultation: {package.name}',
                date=appointment_date, time=appointment_time,
            )
            reservation = WeddingPackageReservation.objects.create(
                client=client, package=package, event_date=event_date,
                appointment=appointment, notes=notes,
            )
        notify_owner(
            f'{client.name} requested {package.name} in {package.color} for {event_date:%b} {event_date.day}; consultation {appointment_date:%b} {appointment_date.day} at {appointment_time:%I:%M %p}.',
            reverse('owner_wedding_packages'),
        )
        messages.success(request, 'Your wedding package reservation and consultation request were sent to the boutique.')
    return redirect('client_wedding_packages')


@customer_required
def client_messages_view(request):
    client = get_object_or_404(Client, user=request.user)
    if request.method == 'POST':
        subject = request.POST.get('subject', '').strip()
        body = request.POST.get('message', '').strip()
        if not subject or not body:
            messages.error(request, 'Enter a subject and message before sending.')
        else:
            ClientMessage.objects.create(client=client, subject=subject, message=body)
            notify_owner(f'Personal message from {client.name}: {subject}', reverse('owner_client_messages'))
            messages.success(request, 'Your personal message was sent to the boutique.')
            return redirect('client_messages')
    return render(request, 'client_messages.html', {'client_messages': ClientMessage.objects.filter(client=client)})


@staff_required
def owner_client_messages_view(request):
    if request.method == 'POST':
        message = get_object_or_404(ClientMessage, pk=request.POST.get('message_id'))
        reply = request.POST.get('owner_reply', '').strip()
        if reply:
            message.owner_reply = reply
            message.replied_at = timezone.now()
            message.is_read = True
            message.save(update_fields=['owner_reply', 'replied_at', 'is_read'])
            ClientNotification.objects.create(client=message.client, message=f'Reply to “{message.subject}”: {reply}')
            messages.success(request, 'Reply sent to the client.')
        else:
            messages.error(request, 'Write a reply before sending.')
        return redirect('owner_client_messages')
    return render(request, 'owner_client_messages.html', {
        'client_messages': ClientMessage.objects.select_related('client').all(),
    })


@staff_required
def client_history_view(request, client_id):
    client = get_object_or_404(Client, pk=client_id)
    return render(request, 'client_history.html', {
        'client': client,
        'rentals': Rental.objects.filter(client=client).select_related('product', 'fitting_appointment').order_by('-requested_on'),
        'orders': Order.objects.filter(client=client).prefetch_related('items').order_by('-created_at'),
        'appointments': Appointment.objects.filter(client=client).order_by('-date', '-time'),
    })


@staff_required
def todo_view(request):
    if request.method == 'POST':
        form = TaskForm(request.POST)
        if form.is_valid():
            task = form.save()
            notify_owner(f'Task added: {task.title} (due {task.due_date:%b} {task.due_date.day}).', reverse('todo'))
            messages.success(request, 'Task saved successfully.')
            return redirect('todo')
    else:
        form = TaskForm()
    return render(request, 'todo.html', {'tasks': Task.objects.filter(is_completed=False).order_by('due_date'), 'form': form})


@staff_required
@require_POST
def mark_notifications_read_view(request):
    OwnerNotification.objects.filter(is_read=False).update(is_read=True)
    if request.headers.get('x-requested-with') == 'XMLHttpRequest':
        return JsonResponse({'ok': True})
    return redirect('dashboard')

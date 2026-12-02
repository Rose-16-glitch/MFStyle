from django.contrib import admin
from django.http import HttpResponseRedirect
from django.urls import reverse

from .models import Appointment, CartItem, Client, ClientNotification, CustomDesignRequest, Order, OrderItem, OwnerAvailability, OwnerUnavailable, Product, Rental, Task


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'usage_category', 'price', 'rental_price', 'rental_status', 'available_again_date', 'available_for_sale', 'is_active')
    list_filter = ('is_active', 'category', 'available_for_rent', 'available_for_sale')
    search_fields = ('title',)

    def add_view(self, request, form_url='', extra_context=None):
        return HttpResponseRedirect(f"{reverse('products')}?add=1")


@admin.register(Client)
class ClientAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'phone', 'user')
    search_fields = ('name', 'email', 'phone')


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ('client', 'service', 'date', 'time', 'status')
    list_filter = ('status', 'date')
    list_editable = ('status',)


@admin.register(OwnerUnavailable)
class OwnerUnavailableAdmin(admin.ModelAdmin):
    list_display = ('date', 'start_time', 'end_time', 'reason')
    list_filter = ('date',)
    ordering = ('date', 'start_time')


@admin.register(OwnerAvailability)
class OwnerAvailabilityAdmin(admin.ModelAdmin):
    list_display = ('date', 'start_time', 'end_time')
    list_filter = ('date',)
    ordering = ('date', 'start_time')


@admin.register(CustomDesignRequest)
class CustomDesignRequestAdmin(admin.ModelAdmin):
    list_display = ('client', 'fitting_appointment', 'status', 'created_at')
    list_filter = ('status', 'created_at')


@admin.register(Rental)
class RentalAdmin(admin.ModelAdmin):
    list_display = ('client', 'product', 'status', 'fulfillment_method', 'delivery_fee', 'pickup_date', 'rented_date', 'due_date', 'price')
    list_filter = ('status', 'pickup_date', 'due_date')
    list_editable = ('status', 'delivery_fee', 'pickup_date', 'rented_date', 'due_date')

    def save_model(self, request, obj, form, change):
        previous = Rental.objects.filter(pk=obj.pk).first() if change else None
        if previous and obj.fulfillment_method == 'Pickup':
            obj.delivery_fee = 0
        super().save_model(request, obj, form, change)
        if previous and (previous.delivery_fee != obj.delivery_fee or previous.fulfillment_method != obj.fulfillment_method):
            ClientNotification.objects.create(
                client=obj.client, rental=obj,
                message=(f"The boutique updated {obj.product.title}: collection is {obj.get_fulfillment_method_display()}"
                         + (f" with a delivery fee of PHP {obj.delivery_fee}." if obj.fulfillment_method == 'Delivery' else '.')),
            )


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('product_title', 'quantity', 'unit_price')


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'client', 'created_at', 'total', 'fulfillment_method', 'delivery_fee', 'payment_method', 'status')
    list_filter = ('status', 'created_at')
    list_editable = ('delivery_fee', 'status')
    inlines = (OrderItemInline,)
    actions = ('approve_cancellation_requests', 'reject_cancellation_requests')

    @admin.action(description='Approve selected cancellation requests')
    def approve_cancellation_requests(self, request, queryset):
        count = 0
        for order in queryset.filter(status='Cancellation requested'):
            order.status = 'Cancelled'
            order.cancellation_previous_status = ''
            order.save(update_fields=['status', 'cancellation_previous_status'])
            ClientNotification.objects.create(
                client=order.client, order=order,
                message=f'The boutique approved the cancellation of order #{order.pk}.',
            )
            count += 1
        self.message_user(request, f'Approved {count} cancellation request(s).')

    @admin.action(description='Reject selected cancellation requests')
    def reject_cancellation_requests(self, request, queryset):
        count = 0
        for order in queryset.filter(status='Cancellation requested'):
            order.status = order.cancellation_previous_status or 'Confirmed'
            order.cancellation_previous_status = ''
            order.save(update_fields=['status', 'cancellation_previous_status'])
            ClientNotification.objects.create(
                client=order.client, order=order,
                message=f'The boutique rejected the cancellation request for order #{order.pk}.',
            )
            count += 1
        self.message_user(request, f'Rejected {count} cancellation request(s).')

    def save_model(self, request, obj, form, change):
        previous = Order.objects.filter(pk=obj.pk).first() if change else None
        if previous and obj.fulfillment_method == 'Pickup':
            obj.delivery_fee = 0
        if previous and previous.delivery_fee != obj.delivery_fee:
            obj.total = previous.total - previous.delivery_fee + obj.delivery_fee
        super().save_model(request, obj, form, change)
        if previous and (
            previous.delivery_fee != obj.delivery_fee
            or previous.fulfillment_method != obj.fulfillment_method
            or previous.status != obj.status
        ):
            updates = [f'status: {obj.get_status_display()}'] if previous.status != obj.status else []
            if previous.fulfillment_method != obj.fulfillment_method:
                updates.append(f'collection: {obj.get_fulfillment_method_display()}')
            if previous.delivery_fee != obj.delivery_fee and obj.fulfillment_method == 'Delivery':
                updates.append(f'delivery fee: PHP {obj.delivery_fee}')
            ClientNotification.objects.create(
                client=obj.client, order=obj,
                message=f"The boutique updated order #{obj.pk}: " + '; '.join(updates) + '.',
            )


admin.site.register((CartItem, Task))

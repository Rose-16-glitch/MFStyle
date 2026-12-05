from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import timedelta

# 1. Client Model
class Client(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, null=True, blank=True, related_name='client_profile')
    name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    address = models.TextField()
    notes = models.TextField(blank=True, null=True)
    last_visit = models.DateField(auto_now=True)
    created_at = models.DateTimeField(auto_now_add=True)
    cancellation_requested_at = models.DateTimeField(null=True, blank=True)
    cancellation_status = models.CharField(max_length=20, choices=[('None', 'None'), ('Pending', 'Pending'), ('Approved', 'Approved'), ('Declined', 'Declined')], default='None')

    def __str__(self):
        return self.name

# 2. Product Catalog Model
class Product(models.Model):
    USE_CHOICES = [
        ('First use', 'First use'),
        ('Second use', 'Second use'),
        ('3 or more uses', '3 or more uses'),
    ]
    CATEGORY_CHOICES = [
        ('Gowns', 'Gowns'),
        ('Wedding', 'Wedding'),
        ('Prom', 'Prom'),
        ('Bridesmaid', 'Bridesmaid'),
        ('Tuxedo', 'Tuxedo'),
        ('Barong', 'Barong'),
        ('Coat', 'Coat'),
        ('Pants', 'Pants'),
        ('Vest', 'Vest'),
        ('Longsleeves', 'Longsleeves'),
    ]
    title = models.CharField(max_length=100)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='Gowns')
    price = models.DecimalField(max_digits=10, decimal_places=2)
    rental_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    image = models.ImageField(upload_to='products/')
    available_for_rent = models.BooleanField(default=True)
    available_for_sale = models.BooleanField(default=True)
    usage_category = models.CharField(max_length=20, choices=USE_CHOICES, default='First use')
    is_active = models.BooleanField(default=True)
    RENTAL_STATUS_CHOICES = [('Available', 'Available'), ('Rented', 'Rented')]
    rental_status = models.CharField(max_length=20, choices=RENTAL_STATUS_CHOICES, default='Available')
    available_again_date = models.DateField(null=True, blank=True)

    class Meta:
        verbose_name = 'catalog item'
        verbose_name_plural = 'catalog items'

    def __str__(self):
        return self.title

    @property
    def is_available_for_rent(self):
        if not self.available_for_rent:
            return False
        if self.rental_status != 'Rented':
            return True
        return bool(self.available_again_date and self.available_again_date <= timezone.localdate())

# 3. Appointments Model
class Appointment(models.Model):
    STATUS_CHOICES = [('Confirmed', 'Confirmed'), ('Pending', 'Pending'), ('Cancelled', 'Cancelled')]
    client = models.ForeignKey(Client, on_delete=models.CASCADE)
    service = models.CharField(max_length=100) # e.g. Gown Fitting, Consultation
    date = models.DateField()
    time = models.TimeField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')


class CustomDesignRequest(models.Model):
    client = models.ForeignKey(Client, on_delete=models.CASCADE, related_name='design_requests')
    design_image = models.ImageField(upload_to='custom_designs/')
    fitting_appointment = models.ForeignKey(Appointment, on_delete=models.SET_NULL, null=True, blank=True, related_name='design_requests')
    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, default='Pending')

    class Meta:
        ordering = ('-created_at',)


class OwnerUnavailable(models.Model):
    date = models.DateField(db_index=True)
    start_time = models.TimeField(null=True, blank=True)
    end_time = models.TimeField(null=True, blank=True)
    reason = models.CharField(max_length=150, blank=True)

    def clean(self):
        from django.core.exceptions import ValidationError

        if bool(self.start_time) != bool(self.end_time):
            raise ValidationError('Enter both a start time and an end time, or leave both blank for the whole day.')
        if self.start_time and self.end_time and self.end_time <= self.start_time:
            raise ValidationError({'end_time': 'End time must be after start time.'})

    def __str__(self):
        if self.start_time and self.end_time:
            return f'{self.date} ({self.start_time:%H:%M}-{self.end_time:%H:%M})'
        return f'{self.date} (all day)'


class OwnerAvailability(models.Model):
    date = models.DateField(db_index=True)
    start_time = models.TimeField()
    end_time = models.TimeField()

    class Meta:
        ordering = ('date', 'start_time')
        verbose_name = 'owner appointment availability'
        verbose_name_plural = 'owner appointment availability'

    def clean(self):
        from django.core.exceptions import ValidationError

        if self.end_time <= self.start_time:
            raise ValidationError({'end_time': 'End time must be after start time.'})

    def __str__(self):
        return f'{self.date}: {self.start_time:%H:%M}-{self.end_time:%H:%M}'


class OwnerSchedule(models.Model):
    WEEKDAY_CHOICES = [
        (0, 'Monday'), (1, 'Tuesday'), (2, 'Wednesday'), (3, 'Thursday'),
        (4, 'Friday'), (5, 'Saturday'), (6, 'Sunday'),
    ]
    weekday = models.PositiveSmallIntegerField(choices=WEEKDAY_CHOICES)
    start_time = models.TimeField()
    end_time = models.TimeField()

    class Meta:
        ordering = ('weekday', 'start_time')
        unique_together = ('weekday', 'start_time', 'end_time')
        verbose_name = 'owner appointment schedule'
        verbose_name_plural = 'owner appointment schedule'

    def clean(self):
        from django.core.exceptions import ValidationError

        if self.end_time <= self.start_time:
            raise ValidationError({'end_time': 'End time must be after start time.'})

    def __str__(self):
        return f'{self.get_weekday_display()}: {self.start_time:%H:%M}-{self.end_time:%H:%M}'

# 4. Clothing Rentals Model
class Rental(models.Model):
    STATUS_CHOICES = [
        ('Requested', 'Reservation requested'),
        ('Fitting scheduled', 'Fitting scheduled'),
        ('Ready for pickup', 'Ready for pickup'),
        ('Rented', 'Picked up'),
        ('Returned', 'Returned'),
        ('Cancelled', 'Cancelled'),
    ]
    client = models.ForeignKey(Client, on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    fitting_appointment = models.ForeignKey('Appointment', on_delete=models.SET_NULL, null=True, blank=True, related_name='rental_requests')
    requested_on = models.DateTimeField(auto_now_add=True)
    pickup_date = models.DateField(null=True, blank=True)
    fulfillment_time = models.TimeField(null=True, blank=True)
    rented_date = models.DateField(null=True, blank=True)
    due_date = models.DateField(null=True, blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    fulfillment_method = models.CharField(max_length=10, choices=[('Pickup', 'Store pickup'), ('Delivery', 'Delivery')], default='Pickup')
    delivery_address = models.TextField(blank=True)
    delivery_fee = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='Requested')
    is_returned = models.BooleanField(default=False)
    cancellation_requested_at = models.DateTimeField(null=True, blank=True)
    cancellation_decision = models.CharField(max_length=20, choices=[('Pending', 'Pending'), ('Approved', 'Approved'), ('Declined', 'Declined')], blank=True)
    due_reminder_sent = models.BooleanField(default=False)
    event_date = models.DateField(null=True, blank=True)
    use_condition = models.CharField(max_length=20, choices=[('First use', 'First use'), ('Already used', 'Already used')], blank=True)

    def save(self, *args, **kwargs):
        if self.status == 'Returned':
            self.is_returned = True
        elif self.is_returned:
            self.status = 'Returned'
        super().save(*args, **kwargs)

    @property
    def can_request_cancellation(self):
        if self.is_returned or self.status in ('Returned', 'Cancelled') or self.cancellation_requested_at:
            return False
        if self.pickup_date and self.pickup_date <= timezone.localdate() + timedelta(days=2):
            return False
        return True


class CartItem(models.Model):
    client = models.ForeignKey(Client, on_delete=models.CASCADE, related_name='cart_items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)

    class Meta:
        unique_together = ('client', 'product')

    @property
    def subtotal(self):
        return self.product.price * self.quantity


class Order(models.Model):
    STATUS_CHOICES = [
        ('Pending', 'Pending'), ('Confirmed', 'Confirmed'), ('Preparing', 'Preparing'),
        ('Ready for pickup', 'Ready for pickup'), ('Out for delivery', 'Out for delivery'),
        ('Delivered', 'Delivered'), ('Picked up', 'Picked up'),
        ('Received', 'Received'), ('Cancellation requested', 'Cancellation requested'),
        ('Refund requested', 'Refund requested'), ('Cancelled', 'Cancelled'),
        ('Refunded', 'Refunded'), ('Completed', 'Completed'),
    ]
    FULFILLMENT_CHOICES = [('Pickup', 'Store pickup'), ('Delivery', 'Delivery')]
    client = models.ForeignKey(Client, on_delete=models.CASCADE, related_name='orders')
    created_at = models.DateTimeField(auto_now_add=True)
    total = models.DecimalField(max_digits=10, decimal_places=2)
    delivery_address = models.TextField(blank=True)
    fulfillment_method = models.CharField(max_length=10, choices=FULFILLMENT_CHOICES, default='Pickup')
    delivery_fee = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    scheduled_date = models.DateField(null=True, blank=True)
    scheduled_time = models.TimeField(null=True, blank=True)
    payment_method = models.CharField(max_length=30, default='Cash on delivery')
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='Pending')
    cancellation_previous_status = models.CharField(max_length=30, blank=True)


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True)
    product_title = models.CharField(max_length=100)
    quantity = models.PositiveIntegerField()
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)

    @property
    def subtotal(self):
        return self.unit_price * self.quantity

# 5. Wedding Packages Model
class WeddingPackage(models.Model):
    couple_names = models.CharField(max_length=200) # e.g. Sarah Johnson & Michael Chen
    wedding_date = models.DateField()
    package_name = models.CharField(max_length=100)
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    deposit_paid = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, default='Active')


class WeddingPackageOption(models.Model):
    name = models.CharField(max_length=150)
    color = models.CharField(max_length=60)
    description = models.TextField(blank=True)
    gown_style = models.TextField(blank=True)
    inclusions = models.TextField()
    specifications = models.TextField(blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ('name', 'color')

    def __str__(self):
        return f'{self.name} ({self.color})'


class WeddingPackageImage(models.Model):
    package = models.ForeignKey(WeddingPackageOption, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='wedding_packages/')
    caption = models.CharField(max_length=150, blank=True)


class WeddingPackageReservation(models.Model):
    STATUS_CHOICES = [('Pending', 'Pending'), ('Confirmed', 'Confirmed'), ('Declined', 'Declined'), ('Cancelled', 'Cancelled')]
    client = models.ForeignKey(Client, on_delete=models.CASCADE, related_name='wedding_reservations')
    package = models.ForeignKey(WeddingPackageOption, on_delete=models.PROTECT, related_name='reservations')
    event_date = models.DateField()
    appointment = models.ForeignKey(Appointment, on_delete=models.SET_NULL, null=True, blank=True)
    notes = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')
    created_at = models.DateTimeField(auto_now_add=True)


class ClientMessage(models.Model):
    client = models.ForeignKey(Client, on_delete=models.CASCADE, related_name='messages')
    subject = models.CharField(max_length=150)
    message = models.TextField()
    owner_reply = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    replied_at = models.DateTimeField(null=True, blank=True)
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ('-created_at',)

# 6. To-Do Tasks Model
class Task(models.Model):
    PRIORITY_CHOICES = [('high', 'High Priority'), ('medium', 'Medium Priority'), ('low', 'Low Priority')]
    title = models.CharField(max_length=200)
    client = models.ForeignKey(Client, on_delete=models.CASCADE, null=True, blank=True)
    due_date = models.DateField()
    description = models.TextField(blank=True, null=True)
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='medium')
    is_completed = models.BooleanField(default=False)


class OwnerNotification(models.Model):
    message = models.CharField(max_length=255)
    link = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ('-created_at',)

    def __str__(self):
        return self.message


class ClientNotification(models.Model):
    client = models.ForeignKey(Client, on_delete=models.CASCADE, related_name='notifications')
    rental = models.ForeignKey(Rental, on_delete=models.CASCADE, null=True, blank=True)
    order = models.ForeignKey(Order, on_delete=models.CASCADE, null=True, blank=True)
    message = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ('-created_at',)

    def __str__(self):
        return self.message

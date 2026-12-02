from django import forms
from .models import Appointment, Rental, Client, Product, Task, OwnerAvailability, CustomDesignRequest, Order, WeddingPackageOption
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.models import User
from decimal import Decimal


class ClientRegistrationForm(UserCreationForm):
    name = forms.CharField(max_length=150, label='Full name')
    email = forms.EmailField()
    phone = forms.CharField(max_length=20)
    address = forms.CharField(widget=forms.Textarea(attrs={'rows': 3}))

    class Meta(UserCreationForm.Meta):
        model = User
        fields = ('username', 'name', 'email', 'phone', 'address')

    def clean_email(self):
        email = self.cleaned_data['email'].strip()
        if User.objects.filter(email__iexact=email).exists():
            raise forms.ValidationError('An account with this email already exists.')
        return email

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for field in self.fields.values():
            field.widget.attrs['class'] = 'form-input'


class CatalogProductForm(forms.ModelForm):
    LISTING_CHOICES = (
        ('rent', 'For rent only'),
        ('sale', 'For sale only'),
        ('both', 'For rent and sale'),
    )
    listing_type = forms.ChoiceField(
        choices=LISTING_CHOICES,
        widget=forms.RadioSelect,
        initial='both',
        label='List this item',
    )
    sale_price = forms.DecimalField(max_digits=10, decimal_places=2, min_value=Decimal('0.01'), required=False, label='Sale price (PHP)', widget=forms.NumberInput(attrs={'class': 'form-input', 'step': '0.01'}))
    rental_price = forms.DecimalField(max_digits=10, decimal_places=2, min_value=Decimal('0.01'), required=False, label='Rental price (PHP)', widget=forms.NumberInput(attrs={'class': 'form-input', 'step': '0.01'}))

    class Meta:
        model = Product
        fields = ('title', 'category', 'usage_category', 'image', 'rental_status', 'available_again_date')
        widgets = {
            'title': forms.TextInput(attrs={'class': 'form-input', 'placeholder': 'Item name'}),
            'category': forms.Select(attrs={'class': 'form-input'}),
            'usage_category': forms.Select(attrs={'class': 'form-input'}),
            'image': forms.ClearableFileInput(attrs={'class': 'form-input', 'accept': 'image/*'}),
            'rental_status': forms.Select(attrs={'class': 'form-input'}),
            'available_again_date': forms.DateInput(attrs={'class': 'form-input', 'type': 'date'}),
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['listing_type'].widget.attrs['class'] = 'listing-type-choice'
        if self.instance and self.instance.pk:
            self.fields['listing_type'].initial = (
                'both' if self.instance.available_for_rent and self.instance.available_for_sale
                else 'rent' if self.instance.available_for_rent
                else 'sale'
            )
            self.fields['sale_price'].initial = self.instance.price if self.instance.available_for_sale else None
            self.fields['rental_price'].initial = self.instance.rental_price

    def clean(self):
        cleaned = super().clean()
        listing_type = cleaned.get('listing_type')
        if listing_type in ('sale', 'both') and not cleaned.get('sale_price'):
            self.add_error('sale_price', 'Enter a sale price for items available for sale.')
        if listing_type in ('rent', 'both') and not cleaned.get('rental_price'):
            self.add_error('rental_price', 'Enter a rental price for items available for rent.')
        if listing_type in ('rent', 'both') and cleaned.get('rental_status') == 'Rented' and not cleaned.get('available_again_date'):
            self.add_error('available_again_date', 'Enter the date this item will be available again.')
        return cleaned

    def save(self, commit=True):
        product = super().save(commit=False)
        listing_type = self.cleaned_data['listing_type']
        sale_price = self.cleaned_data.get('sale_price')
        rental_price = self.cleaned_data.get('rental_price')
        product.available_for_rent = listing_type in ('rent', 'both')
        product.available_for_sale = listing_type in ('sale', 'both')
        product.rental_price = rental_price
        product.price = sale_price if sale_price is not None else rental_price
        if commit:
            product.save()
            self.save_m2m()
        return product

class AppointmentForm(forms.ModelForm):
    class Meta:
        model = Appointment
        fields = ['client', 'service', 'date', 'time', 'status']
        widgets = {
            'client': forms.Select(attrs={'class': 'form-input'}),
            'service': forms.TextInput(attrs={'class': 'form-input', 'placeholder': 'e.g. Gown Fitting'}),
            'date': forms.DateInput(attrs={'class': 'form-input', 'type': 'date'}),
            'time': forms.TimeInput(attrs={'class': 'form-input', 'type': 'time'}),
            'status': forms.Select(attrs={'class': 'form-input'}),
        }


class OwnerAvailabilityForm(forms.ModelForm):
    schedule_id = forms.IntegerField(required=False, widget=forms.HiddenInput())

    class Meta:
        model = OwnerAvailability
        fields = ('date', 'start_time', 'end_time')
        widgets = {
            'date': forms.DateInput(attrs={'class': 'form-input', 'type': 'date'}),
            'start_time': forms.TimeInput(attrs={'class': 'form-input', 'type': 'time'}),
            'end_time': forms.TimeInput(attrs={'class': 'form-input', 'type': 'time'}),
        }


class CustomDesignRequestForm(forms.ModelForm):
    class Meta:
        model = CustomDesignRequest
        fields = ('design_image',)
        widgets = {'design_image': forms.ClearableFileInput(attrs={'accept': 'image/*'})}

class RentalForm(forms.ModelForm):
    class Meta:
        model = Rental
        fields = ['client', 'product', 'pickup_date', 'rented_date', 'due_date', 'price', 'status', 'is_returned']
        widgets = {
            'client': forms.Select(attrs={'class': 'form-input'}),
            'product': forms.Select(attrs={'class': 'form-input'}),
            'pickup_date': forms.DateInput(attrs={'class': 'form-input', 'type': 'date'}),
            'rented_date': forms.DateInput(attrs={'class': 'form-input', 'type': 'date'}),
            'due_date': forms.DateInput(attrs={'class': 'form-input', 'type': 'date'}),
            'price': forms.NumberInput(attrs={'class': 'form-input', 'placeholder': '0.00'}),
            'status': forms.Select(attrs={'class': 'form-input'}),
        }

class ClientForm(forms.ModelForm):
    class Meta:
        model = Client
        fields = ['name', 'email', 'phone', 'address', 'notes']
        widgets = {
            'name': forms.TextInput(attrs={'class': 'form-input'}),
            'email': forms.EmailInput(attrs={'class': 'form-input'}),
            'phone': forms.TextInput(attrs={'class': 'form-input'}),
            'address': forms.Textarea(attrs={'class': 'form-input', 'rows': 3}),
            'notes': forms.Textarea(attrs={'class': 'form-input', 'rows': 2}),
        }


class TaskForm(forms.ModelForm):
    class Meta:
        model = Task
        fields = ('title', 'description', 'due_date', 'priority')
        labels = {'title': 'Subject', 'description': 'Description', 'due_date': 'Deadline / due date'}
        widgets = {
            'title': forms.TextInput(attrs={'class': 'form-input', 'placeholder': 'Task subject'}),
            'description': forms.Textarea(attrs={'class': 'form-input', 'rows': 4, 'placeholder': 'Add task details or notes'}),
            'due_date': forms.DateInput(attrs={'class': 'form-input', 'type': 'date'}),
            'priority': forms.Select(attrs={'class': 'form-input'}),
        }


class WeddingPackageOptionForm(forms.ModelForm):
    class Meta:
        model = WeddingPackageOption
        fields = ('name', 'color', 'description', 'gown_style', 'inclusions', 'specifications', 'price', 'is_active')
        widgets = {
            'name': forms.TextInput(attrs={'class': 'form-input'}),
            'color': forms.TextInput(attrs={'class': 'form-input', 'placeholder': 'e.g. Ivory, blush pink'}),
            'description': forms.Textarea(attrs={'class': 'form-input', 'rows': 3}),
            'gown_style': forms.Textarea(attrs={'class': 'form-input', 'rows': 3}),
            'inclusions': forms.Textarea(attrs={'class': 'form-input', 'rows': 4}),
            'specifications': forms.Textarea(attrs={'class': 'form-input', 'rows': 4}),
            'price': forms.NumberInput(attrs={'class': 'form-input', 'min': '0', 'step': '0.01'}),
        }


class CheckoutForm(forms.Form):
    fulfillment_method = forms.ChoiceField(
        choices=Order.FULFILLMENT_CHOICES,
        widget=forms.RadioSelect,
        initial='Pickup',
        label='How would you like to receive your order?',
    )
    delivery_address = forms.CharField(required=False, widget=forms.Textarea(attrs={'rows': 3, 'placeholder': 'Complete delivery location'}))

    def clean(self):
        cleaned = super().clean()
        if cleaned.get('fulfillment_method') == 'Delivery':
            if not cleaned.get('delivery_address', '').strip():
                self.add_error('delivery_address', 'Enter the delivery location.')
        return cleaned

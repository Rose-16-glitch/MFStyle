import django.db.models.deletion
import django.utils.timezone
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ('store', '0002_client_weddingpackage_product_category_appointment_and_more'),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.AddField(
            model_name='client', name='user',
            field=models.OneToOneField(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, related_name='client_profile', to=settings.AUTH_USER_MODEL),
        ),
        migrations.AddField(model_name='product', name='available_for_rent', field=models.BooleanField(default=True)),
        migrations.AddField(model_name='product', name='available_for_sale', field=models.BooleanField(default=True)),
        migrations.AddField(model_name='product', name='rental_price', field=models.DecimalField(blank=True, decimal_places=2, max_digits=10, null=True)),
        migrations.AlterField(model_name='rental', name='rented_date', field=models.DateField(blank=True, null=True)),
        migrations.AlterField(model_name='rental', name='due_date', field=models.DateField(blank=True, null=True)),
        migrations.AddField(model_name='rental', name='requested_on', field=models.DateTimeField(auto_now_add=True, default=django.utils.timezone.now), preserve_default=False),
        migrations.AddField(model_name='rental', name='pickup_date', field=models.DateField(blank=True, null=True)),
        migrations.AddField(
            model_name='rental', name='fitting_appointment',
            field=models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='rental_requests', to='store.appointment'),
        ),
        migrations.AddField(
            model_name='rental', name='status',
            field=models.CharField(choices=[('Requested', 'Reservation requested'), ('Fitting scheduled', 'Fitting scheduled'), ('Ready for pickup', 'Ready for pickup'), ('Rented', 'Picked up'), ('Returned', 'Returned')], default='Requested', max_length=30),
        ),
        migrations.CreateModel(
            name='CartItem',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('quantity', models.PositiveIntegerField(default=1)),
                ('client', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='cart_items', to='store.client')),
                ('product', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, to='store.product')),
            ],
            options={'unique_together': {('client', 'product')}},
        ),
        migrations.CreateModel(
            name='Order',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('total', models.DecimalField(decimal_places=2, max_digits=10)),
                ('delivery_address', models.TextField(blank=True)),
                ('payment_method', models.CharField(default='Cash on delivery', max_length=30)),
                ('status', models.CharField(choices=[('Pending', 'Pending'), ('Confirmed', 'Confirmed'), ('Completed', 'Completed'), ('Cancelled', 'Cancelled')], default='Pending', max_length=20)),
                ('client', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='orders', to='store.client')),
            ],
        ),
        migrations.CreateModel(
            name='OrderItem',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('product_title', models.CharField(max_length=100)),
                ('quantity', models.PositiveIntegerField()),
                ('unit_price', models.DecimalField(decimal_places=2, max_digits=10)),
                ('order', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='items', to='store.order')),
                ('product', models.ForeignKey(null=True, on_delete=django.db.models.deletion.SET_NULL, to='store.product')),
            ],
        ),
    ]

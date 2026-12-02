from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('store', '0011_order_delivery_fee_order_fulfillment_method_and_more'),
    ]

    operations = [
        migrations.AddField(
            model_name='rental',
            name='fulfillment_method',
            field=models.CharField(choices=[('Pickup', 'Store pickup'), ('Delivery', 'Delivery')], default='Pickup', max_length=10),
        ),
        migrations.AddField(
            model_name='rental',
            name='delivery_address',
            field=models.TextField(blank=True),
        ),
        migrations.AddField(
            model_name='rental',
            name='delivery_fee',
            field=models.DecimalField(decimal_places=2, default=0, max_digits=8),
        ),
    ]

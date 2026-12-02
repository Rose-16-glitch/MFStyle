from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('store', '0013_clientnotification'),
    ]

    operations = [
        migrations.AlterField(
            model_name='order',
            name='status',
            field=models.CharField(
                choices=[
                    ('Pending', 'Pending'),
                    ('Confirmed', 'Confirmed'),
                    ('Preparing', 'Preparing'),
                    ('Ready for pickup', 'Ready for pickup'),
                    ('Out for delivery', 'Out for delivery'),
                    ('Delivered', 'Delivered'),
                    ('Picked up', 'Picked up'),
                    ('Received', 'Received'),
                    ('Cancellation requested', 'Cancellation requested'),
                    ('Refund requested', 'Refund requested'),
                    ('Cancelled', 'Cancelled'),
                    ('Refunded', 'Refunded'),
                    ('Completed', 'Completed'),
                ],
                default='Pending',
                max_length=30,
            ),
        ),
    ]

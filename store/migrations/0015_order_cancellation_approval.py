from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('store', '0014_order_tracking_statuses'),
    ]

    operations = [
        migrations.AddField(
            model_name='order',
            name='cancellation_previous_status',
            field=models.CharField(blank=True, max_length=30),
        ),
    ]

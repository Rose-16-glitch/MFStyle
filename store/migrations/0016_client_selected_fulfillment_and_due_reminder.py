from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('store', '0015_order_cancellation_approval'),
    ]

    operations = [
        migrations.AddField(
            model_name='rental',
            name='fulfillment_time',
            field=models.TimeField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='rental',
            name='due_reminder_sent',
            field=models.BooleanField(default=False),
        ),
        migrations.AddField(
            model_name='order',
            name='scheduled_date',
            field=models.DateField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='order',
            name='scheduled_time',
            field=models.TimeField(blank=True, null=True),
        ),
    ]

import django.utils.timezone
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('store', '0016_client_selected_fulfillment_and_due_reminder')]

    operations = [
        migrations.AddField(
            model_name='client', name='created_at',
            field=models.DateTimeField(auto_now_add=True, default=django.utils.timezone.now),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name='client', name='cancellation_requested_at',
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='client', name='cancellation_status',
            field=models.CharField(choices=[('None', 'None'), ('Pending', 'Pending'), ('Approved', 'Approved'), ('Declined', 'Declined')], default='None', max_length=20),
        ),
    ]

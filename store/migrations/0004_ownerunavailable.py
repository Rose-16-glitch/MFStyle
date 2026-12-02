from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ('store', '0003_client_accounts_orders_and_rental_tracking'),
    ]

    operations = [
        migrations.CreateModel(
            name='OwnerUnavailable',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('date', models.DateField(db_index=True)),
                ('start_time', models.TimeField(blank=True, null=True)),
                ('end_time', models.TimeField(blank=True, null=True)),
                ('reason', models.CharField(blank=True, max_length=150)),
            ],
        ),
    ]

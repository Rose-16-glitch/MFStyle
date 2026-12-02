from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ('store', '0008_appointment_cancelled_status'),
    ]

    operations = [
        migrations.CreateModel(
            name='OwnerAvailability',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('date', models.DateField(db_index=True)),
                ('start_time', models.TimeField()),
                ('end_time', models.TimeField()),
            ],
            options={
                'verbose_name': 'owner appointment availability',
                'verbose_name_plural': 'owner appointment availability',
                'ordering': ('date', 'start_time'),
            },
        ),
    ]

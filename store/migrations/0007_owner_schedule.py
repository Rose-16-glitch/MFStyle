import datetime

from django.db import migrations, models


def create_default_owner_schedule(apps, schema_editor):
    OwnerSchedule = apps.get_model('store', 'OwnerSchedule')
    for weekday in range(6):
        OwnerSchedule.objects.get_or_create(
            weekday=weekday,
            start_time=datetime.time(8, 0),
            end_time=datetime.time(18, 0),
        )


class Migration(migrations.Migration):
    dependencies = [
        ('store', '0006_product_is_active'),
    ]

    operations = [
        migrations.CreateModel(
            name='OwnerSchedule',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('weekday', models.PositiveSmallIntegerField(choices=[(0, 'Monday'), (1, 'Tuesday'), (2, 'Wednesday'), (3, 'Thursday'), (4, 'Friday'), (5, 'Saturday'), (6, 'Sunday')])),
                ('start_time', models.TimeField()),
                ('end_time', models.TimeField()),
            ],
            options={
                'verbose_name': 'owner appointment schedule',
                'verbose_name_plural': 'owner appointment schedule',
                'ordering': ('weekday', 'start_time'),
                'unique_together': {('weekday', 'start_time', 'end_time')},
            },
        ),
        migrations.RunPython(create_default_owner_schedule, migrations.RunPython.noop),
    ]

from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ('store', '0004_ownerunavailable'),
    ]

    operations = [
        migrations.AddField(
            model_name='product',
            name='usage_category',
            field=models.CharField(choices=[('First use', 'First use'), ('Second use', 'Second use'), ('3 or more uses', '3 or more uses')], default='First use', max_length=20),
        ),
    ]

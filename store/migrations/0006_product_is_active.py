from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ('store', '0005_product_usage_category'),
    ]

    operations = [
        migrations.AddField(
            model_name='product',
            name='is_active',
            field=models.BooleanField(default=True),
        ),
        migrations.AlterModelOptions(
            name='product',
            options={'verbose_name': 'catalog item', 'verbose_name_plural': 'catalog items'},
        ),
    ]

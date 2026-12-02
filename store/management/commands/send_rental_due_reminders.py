from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from store.models import ClientNotification, Rental


class Command(BaseCommand):
    help = 'Notify clients 30 days before their rental return date.'

    def handle(self, *args, **options):
        reminder_date = timezone.localdate() + timedelta(days=30)
        rentals = Rental.objects.filter(
            due_date=reminder_date,
            due_reminder_sent=False,
            is_returned=False,
        ).exclude(status__in=('Returned', 'Cancelled')).select_related('client', 'product')
        count = 0
        for rental in rentals:
            ClientNotification.objects.create(
                client=rental.client,
                rental=rental,
                message=(f'Reminder: your rental of {rental.product.title} is due back on '
                         f'{rental.due_date:%b} {rental.due_date.day}, 30 days from now.'),
            )
            rental.due_reminder_sent = True
            rental.save(update_fields=('due_reminder_sent',))
            count += 1
        self.stdout.write(self.style.SUCCESS(f'Sent {count} rental due reminder(s).'))

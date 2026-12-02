from datetime import timedelta

from django.utils import timezone

from .models import Client, ClientNotification, OwnerNotification, Task


def owner_notifications(request):
    if not request.user.is_authenticated:
        return {}

    if not request.user.is_staff:
        try:
            client = request.user.client_profile
        except Client.DoesNotExist:
            return {}
        notifications = ClientNotification.objects.filter(
            client=client,
            is_read=False,
            created_at__gte=timezone.now() - timedelta(days=30),
        )
        return {'client_notifications': notifications, 'client_notification_count': notifications.count()}

    today = timezone.localdate()
    due_reminders = Task.objects.filter(
        is_completed=False,
        due_date__lte=today + timedelta(days=1),
    ).order_by('due_date')[:5]
    return {
        'owner_notifications': OwnerNotification.objects.filter(is_read=False)[:8],
        'owner_notification_count': OwnerNotification.objects.filter(is_read=False).count(),
        'task_due_reminders': due_reminders,
        'notification_today': today,
        'pending_account_cancellations': Client.objects.filter(cancellation_status='Pending').select_related('user'),
    }

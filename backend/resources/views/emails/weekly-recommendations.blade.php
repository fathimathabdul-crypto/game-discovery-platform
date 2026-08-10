<x-mail::message>
# Hey {{ $user->name }}, here are your picks this week!

<x-mail::table>
| Game | Why we picked it |
|------|-----------------|
@foreach($recommendations as $item)
| **{{ $item['game']->title }}** | {{ $item['reason'] }} |
@endforeach
</x-mail::table>

<x-mail::button :url="url('/games')">
Browse all games
</x-mail::button>

---

Don't want these emails? [Unsubscribe here]({{ $unsubscribeUrl }})

Thanks,
{{ config('app.name') }}
</x-mail::message>
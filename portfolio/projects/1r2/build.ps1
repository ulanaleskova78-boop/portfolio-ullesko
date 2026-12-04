# =========================================================
#  Сборка сайта группы 1Р2
#  Данные -> data/group-data.js + index.html + student.html + students/*.html
#  Запуск: powershell -NoProfile -ExecutionPolicy Bypass -File .\build.ps1
# =========================================================

$ErrorActionPreference = 'Stop'

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$StudentsDir = Join-Path $Root 'students'
$DataDir = Join-Path $Root 'data'
$Utf8 = New-Object System.Text.UTF8Encoding($false)

if (-not (Test-Path $StudentsDir)) { New-Item -ItemType Directory -Path $StudentsDir | Out-Null }
if (-not (Test-Path $DataDir)) { New-Item -ItemType Directory -Path $DataDir | Out-Null }

# ---------------------------------------------------------
#  ДАННЫЕ ГРУППЫ
#  Birth — формат ДД.ММ.ГГГГ (пустая строка = дата не указана)
#  Tg — ник без @ (пустая строка = Telegram не указан)
#  Vk — ник или id... (без @)
# ---------------------------------------------------------
$Students = @(
  [pscustomobject]@{ N=1;  Name='Атабаева Азалия Данияровна';          Birth='27.03.2007'; PhoneRaw='79872562865'; Email='azaliaatabaeva18@gmail.com';      Vk='darlinglh';        Tg='';                Role='' },
  [pscustomobject]@{ N=2;  Name='Байгускарова Лиана Рафисовна';        Birth='22.08.2009'; PhoneRaw='89874872942'; Email='lianabajguskarova@gmail.com';      Vk='id_617584088';     Tg='';                Role='' },
  [pscustomobject]@{ N=3;  Name='Бунин Андрей Иванович';               Birth='09.01.2010'; PhoneRaw='89173508355'; Email='63baam@gmail.com';                 Vk='id208302652';      Tg='ANDREI_BYNUN';    Role='Заместитель старосты' },
  [pscustomobject]@{ N=4;  Name='Воронина Анастасия Сергеевна';        Birth='02.12.2009'; PhoneRaw='89871493409'; Email='nastavoronina701@gmail.com';       Vk='crystalcastles.comm';     Tg='chiefkeefovvna';  Role='Культорг' },
  [pscustomobject]@{ N=5;  Name='Галиева Милена Рустамовна';           Birth='06.05.2010'; PhoneRaw='89174929620'; Email='adzigova@mail.ru';                 Vk='id391198811';      Tg='';                Role='' },
  [pscustomobject]@{ N=6;  Name='Игошина Софья Александровна';          Birth='31.08.2010'; PhoneRaw='89965829400'; Email='igosins025@gmail.com';             Vk='id1126916867';     Tg='sonikkk_075';     Role='' },
  [pscustomobject]@{ N=7;  Name='Ишбаева Алина Радиковна';              Birth='19.09.2008'; PhoneRaw='89371536440'; Email='ishbaeva_a11@mail.ru';             Vk='id805257751';      Tg='';                Role='' },
  [pscustomobject]@{ N=8;  Name='Ишкулов Артём Азатович';              Birth='31.01.2010'; PhoneRaw='89930698507'; Email='artemishkulov310110@gmail.com';    Vk='id457654958';      Tg='exzo1ov';         Role='' },
  [pscustomobject]@{ N=9;  Name='Кочетовский Арсений Юрьевич';         Birth='17.08.2010'; PhoneRaw='89177690336'; Email='kocetovskijarsenij92@gmail.com';   Vk='id636509294';      Tg='';                Role='' },
  [pscustomobject]@{ N=10; Name='Курманаева Ульяна Игоревна';          Birth='07.11.2009'; PhoneRaw='89876167984'; Email='mammatudy56@gmail.com';            Vk='id767876094';      Tg='Liyskaya_678';    Role='Ответственная за журнал' },
  [pscustomobject]@{ N=11; Name='Лешкова Ульяна Константиновна';       Birth='28.01.2011'; PhoneRaw='89273332767'; Email='leshkova.ulyanka@inbox.ru';        Vk='leshkova.ulyanka'; Tg='ullesko';         Role='Староста' },
  [pscustomobject]@{ N=12; Name='Лукиенко Яна Олеговна';               Birth='02.11.2009'; PhoneRaw='89272991127'; Email='lukienkoana913@gmail.com';         Vk='id503097608';      Tg='';                Role='' },
  [pscustomobject]@{ N=13; Name='Миглинайте Мария Андреевна';           Birth='06.10.2010'; PhoneRaw='89870441232'; Email='mariamigl06@mail.ru';              Vk='id764255914';      Tg='mashuhq';         Role='' },
  [pscustomobject]@{ N=14; Name='Патрикеев Егор Николаевич';           Birth='07.10.2010'; PhoneRaw='89174140207'; Email='patrikeeve10@gmail.com';           Vk='id621520606';      Tg='foreeveeer1';     Role='Ответственный за спортивные мероприятия' },
  [pscustomobject]@{ N=15; Name='Переверзев Леонид Валерьевич';        Birth='16.06.2010'; PhoneRaw='89174856932'; Email='plv.10.06.16@yandex.ru';           Vk='id1092029702';     Tg='Felikskkz';       Role='' },
  [pscustomobject]@{ N=16; Name='Сафина Сати Айдаровна';               Birth='07.01.2010'; PhoneRaw='89279529282'; Email='safina.audel@yandex.ru';           Vk='id764250355';      Tg='urnydokils';      Role='' },
  [pscustomobject]@{ N=17; Name='Сафронов Павел Максимович';           Birth='12.05.2010'; PhoneRaw='89174957768'; Email='budni.cheloveka10@bk.ru';          Vk='id785484152';      Tg='Helic0pter0_0';   Role='Ответственный за дежурство' },
  [pscustomobject]@{ N=18; Name='Усманов Артур Ильнурович';            Birth='20.09.2010'; PhoneRaw='89174020580'; Email='turik20092010@gmail.com';          Vk='id833961577';      Tg='O2O2OO22';        Role='Профорг' },
  [pscustomobject]@{ N=19; Name='Усманов Руслан Ильнурович';           Birth='11.09.2010'; PhoneRaw='89870278238'; Email='ruslanusmanov278@gmail.com';       Vk='id565342380';      Tg='Neebyktoya';      Role='' },
  [pscustomobject]@{ N=20; Name='Хусаинова Азалия Рустамовна';         Birth='08.04.2010'; PhoneRaw='89270898126'; Email='azaliagoo534@gmail.com';           Vk='id825064100';      Tg='azzz_h';          Role='' },
  [pscustomobject]@{ N=21; Name='Чурилкина Анна Владимировна';         Birth='21.05.2010'; PhoneRaw='89871315022'; Email='curilkinaanna815@icloud.com';      Vk='id831022588';      Tg='';                Role='Заместитель старосты' },
  [pscustomobject]@{ N=22; Name='Шагимарданов Айнур Ирекович';         Birth='23.11.2009'; PhoneRaw='89173683897'; Email='loxr.1@mail.ru';                   Vk='id1075338430';     Tg='loqryo';          Role='' },
  [pscustomobject]@{ N=23; Name='Шевченко Екатерина Антоновна';        Birth='24.03.2010'; PhoneRaw='89876206279'; Email='lukincukkata@gmail.com';           Vk='tessayyo';         Tg='';                Role='' },
  [pscustomobject]@{ N=24; Name='Шереметьева Александра Владимировна'; Birth='08.08.2009'; PhoneRaw='89279688992'; Email='seremetevasasa165@gmail.com';      Vk='id1077861676';     Tg='sashikss_756';    Role='Культорг' },
  [pscustomobject]@{ N=25; Name='Юдин Роман Витальевич';               Birth='06.07.2007'; PhoneRaw='89093535562'; Email='yudin_roman11@mail.ru';            Vk='id601948049';      Tg='';                Role='' }
)

$Chats = @(
  [pscustomobject]@{ Name='С куратором';                   Url='https://vk.me/join/l8fU40f6duMfiOu6B_6wAyBSyVr0cct4ByA=' },
  [pscustomobject]@{ Name='Без учителя';                   Url='https://vk.me/join/Sl4WlmaVoUb5SN3nWZ2WVccg4F69WYLJnxA=' },
  [pscustomobject]@{ Name='Общий чат';                     Url='https://vk.me/join/qGrPEPnfCCmK4CG8RQhMoaH0QeksiotoSbw=' },
  [pscustomobject]@{ Name='Информатика';                   Url='https://vk.me/join/ouJAQz6FC29eteYT0pz0DNX6Ekidmv28eMM=' },
  [pscustomobject]@{ Name='Математика, Физика';            Url='https://vk.me/join/Um11yIS0SyJ4kNygP2U/UsjCdmq/fNy_Qo8=' },
  [pscustomobject]@{ Name='Биология, Химия';               Url='https://vk.me/join/AcOlw2dVO83XAAiNRnA6vZ_yCeJN4AFCIAQ=' },
  [pscustomobject]@{ Name='История';                       Url='https://vk.me/join/AcOlw2dVO83XAAiNRnA6vZ_yCeJN4AFCIAQ=' },
  [pscustomobject]@{ Name='Русский язык, Литература';      Url='https://vk.me/join/l8fU40f6duMfiOu6B_6wAyBSyVr0cct4ByA=' },
  [pscustomobject]@{ Name='Английский язык';               Url='https://vk.me/join/l8fU40f6duMfiOu6B_6wAyBSyVr0cct4ByA=' },
  [pscustomobject]@{ Name='Введение в специальность';      Url='https://vk.me/join/l8fU40f6duMfiOu6B_6wAyBSyVr0cct4ByA=' },
  [pscustomobject]@{ Name='ОБЗР';                          Url='https://vk.me/join/l8fU40f6duMfiOu6B_6wAyBSyVr0cct4ByA=' },
  [pscustomobject]@{ Name='Курсы';                         Url='https://vk.me/join/b_VsAjisOpxEcVaSYtWCCCanGQsyRvjhYNE=' }
)

$Teacher = [pscustomobject]@{
  Name = 'Халикова Ирина Рифовна'
  PhoneRaw = '79177531458'
  Vk = 'agzhem'
  Email = ''
}

$ActiveOrder = @(11, 3, 21, 17, 10, 24, 4, 14, 18)

# Описания ролей для раздела «Кто есть кто»
$Roles = @(
  [pscustomobject]@{
    Name = 'Староста'
    Short = 'СТ'
    Description = 'Координирует группу, держит связь с классным руководителем и отвечает за организационные вопросы.'
  },
  [pscustomobject]@{
    Name = 'Заместитель старосты'
    Short = 'ЗС'
    Description = 'Помогает старосте и подменяет её, когда нужно решить вопрос по учёбе или группе.'
  },
  [pscustomobject]@{
    Name = 'Профорг'
    Short = 'ПФ'
    Description = 'Отвечает за стипендии, профсоюзные путёвки и защиту интересов студентов.'
  },
  [pscustomobject]@{
    Name = 'Культорг'
    Short = 'КЛ'
    Description = 'Придумывает праздники, мероприятия и поздравления — отвечает за настроение группы.'
  },
  [pscustomobject]@{
    Name = 'Ответственная за журнал'
    Short = 'ЖР'
    Description = 'Заполняет журнал и следит за посещаемостью, помогает с документами группы.'
  },
  [pscustomobject]@{
    Name = 'Ответственный за дежурство'
    Short = 'ДЖ'
    Description = 'Составляет график дежурств и следит, чтобы кабинет оставался в порядке.'
  },
  [pscustomobject]@{
    Name = 'Ответственный за спортивные мероприятия'
    Short = 'СП'
    Description = 'Организует спортивные события, собирает команды и держит связь с физкультурой.'
  }
)

$Meta = [pscustomobject]@{
  Group = '1Р2'
  Years = '2026-2030'
  Lead = 'Актив, чаты и контакты нашей группы — в одном месте.'
  FooterNote = 'Публикуя телефоны, почту и ссылки на соцсети, студенты группы дали согласие на обработку и публикацию персональных данных в рамках этого сайта. Данные не передаются третьим лицам.'
  LegacyMax = 25
}

# ---------------------------------------------------------
#  ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
# ---------------------------------------------------------
$Months = @('января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря')

function HtmlEncode([string]$value) {
  if ($null -eq $value) { return '' }
  return [System.Net.WebUtility]::HtmlEncode($value)
}

function Format-Birth([string]$value) {
  if ([string]::IsNullOrWhiteSpace($value)) { return 'не указана' }
  $parts = $value.Split('.')
  if ($parts.Count -ne 3) { return $value }
  $monthIndex = ([int]$parts[1]) - 1
  if ($monthIndex -lt 0 -or $monthIndex -gt 11) { return $value }
  return ('{0} {1} {2}' -f [int]$parts[0], $Months[$monthIndex], $parts[2])
}

function Format-Phone([string]$value) {
  $digits = $value -replace '\D', ''
  if ($digits.Length -eq 11) {
    return ('+7 {0} {1}-{2}-{3}' -f $digits.Substring(1, 3), $digits.Substring(4, 3), $digits.Substring(7, 2), $digits.Substring(9, 2))
  }
  return $value
}

function Get-Initials([string]$name) {
  $parts = $name -split '\s+'
  if ($parts.Count -ge 2) {
    return (([string]$parts[0][0]) + ([string]$parts[1][0])).ToUpper()
  }
  return ([string]$parts[0][0]).ToUpper()
}

function Get-VkUrl([string]$vk) {
  if ([string]::IsNullOrWhiteSpace($vk)) { return '' }
  $value = $vk.Trim().TrimStart('@')
  if ($value -match '^id_?(\d+)$') { return 'https://vk.com/id' + $Matches[1] }
  return 'https://vk.com/' + $value
}

function Get-TgUrl([string]$tg) {
  if ([string]::IsNullOrWhiteSpace($tg)) { return '' }
  return 'https://t.me/' + $tg.Trim().TrimStart('@')
}

function Get-EmailUrl([string]$email) {
  if ([string]::IsNullOrWhiteSpace($email)) { return '' }
  $domain = ($email.Split('@')[1]).ToLowerInvariant()
  $encoded = [uri]::EscapeDataString($email)

  switch -Regex ($domain) {
    '^gmail\.com$' { return 'https://mail.google.com/mail/?view=cm&fs=1&to=' + $encoded }
    '^(mail\.ru|bk\.ru|inbox\.ru|list\.ru)$' { return 'https://e.mail.ru/compose/?to=' + $encoded }
    '^(yandex\.ru|ya\.ru)$' { return 'https://mail.yandex.ru/compose?to=' + $encoded }
    '^icloud\.com$' { return 'https://www.icloud.com/mail/' }
    default { return 'mailto:' + $email }
  }
}

function Get-StudentUrl([int]$number) {
  if ($number -le $Meta.LegacyMax) { return ('students/{0:D2}.html' -f $number) }
  return ('student.html?id={0}' -f $number)
}

$CopyIcon = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15V6a2 2 0 0 1 2-2h9"></path></svg>'

function New-CopyButton([string]$value, [string]$label, [string]$toast) {
  $v = HtmlEncode $value
  $l = HtmlEncode $label
  $t = HtmlEncode $toast
  return @"
<button class="contact__copy" type="button" data-copy="$v" data-copy-label="$l" data-copy-toast="$t" aria-label="Скопировать: $l" title="Скопировать">$CopyIcon</button>
"@
}

# ---------------------------------------------------------
#  ДАННЫЕ ДЛЯ JS (единый источник для сайта и админки)
# ---------------------------------------------------------
$StudentData = foreach ($student in $Students) {
  [ordered]@{
    id       = $student.N
    name     = $student.Name
    birth    = $student.Birth
    phoneRaw = $student.PhoneRaw
    phone    = (Format-Phone $student.PhoneRaw)
    email    = $student.Email
    vk       = $student.Vk
    tg       = $student.Tg
    role     = $student.Role
    active   = ($ActiveOrder -contains $student.N)
  }
}

$ChatData = foreach ($chat in $Chats) {
  [ordered]@{ name = $chat.Name; url = $chat.Url }
}

$RoleData = foreach ($role in $Roles) {
  [ordered]@{ name = $role.Name; short = $role.Short; description = $role.Description }
}

$GroupData = [ordered]@{
  meta = [ordered]@{
    group      = $Meta.Group
    years      = $Meta.Years
    lead       = $Meta.Lead
    footerNote = $Meta.FooterNote
    updated    = (Get-Date).ToString('yyyy-MM-dd')
    legacyMax  = $Meta.LegacyMax
  }
  students   = @($StudentData)
  activeOrder = @($ActiveOrder)
  roles      = @($RoleData)
  chats      = @($ChatData)
  teacher    = [ordered]@{
    name     = $Teacher.Name
    phoneRaw = $Teacher.PhoneRaw
    phone    = (Format-Phone $Teacher.PhoneRaw)
    vk       = $Teacher.Vk
    email    = $Teacher.Email
  }
}

$GroupDataJson = ConvertTo-Json -InputObject $GroupData -Depth 12
$GroupDataJs = "/* Автоматически созданный файл. Правьте данные через admin.html или build.ps1. */`r`nwindow.GROUP_DATA = $GroupDataJson;`r`n"
[System.IO.File]::WriteAllText((Join-Path $DataDir 'group-data.js'), $GroupDataJs, $Utf8)
Write-Output 'Готово: data\group-data.js'

# ---------------------------------------------------------
#  КАРТОЧКИ АКТИВА
# ---------------------------------------------------------
$ActiveCards = foreach ($studentNumber in $ActiveOrder) {
  $student = $Students | Where-Object { $_.N -eq $studentNumber }
  if (-not $student) { continue }
  $number = '{0:D2}' -f $student.N
  $initials = Get-Initials $student.Name
  $role = HtmlEncode $student.Role
  $name = HtmlEncode $student.Name
  $url = HtmlEncode (Get-StudentUrl $student.N)

  @"
<a class="active-card" href="$url" data-role="$role">
  <span class="active-card__avatar" aria-hidden="true">$initials</span>
  <span class="active-card__role">$role</span>
  <span class="active-card__name">$name</span>
  <span class="active-card__arrow" aria-hidden="true">→</span>
</a>
"@
}
$ActiveCardsHtml = ($ActiveCards -join "`r`n")

# ---------------------------------------------------------
#  «КТО ЕСТЬ КТО» — КАРТОЧКИ РОЛЕЙ
# ---------------------------------------------------------
$RoleCards = foreach ($role in $Roles) {
  $members = @($Students | Where-Object { $_.Role -eq $role.Name })
  if ($members.Count -eq 0) { continue }

  $people = ($members | ForEach-Object {
    '<span class="role-card__person">' + (HtmlEncode $_.Name) + '</span>'
  }) -join ''

  $roleName = HtmlEncode $role.Name
  $roleShort = HtmlEncode $role.Short
  $roleDesc = HtmlEncode $role.Description

  @"
<button class="role-card" type="button" data-role-filter="$roleName">
  <span class="role-card__top">
    <span class="role-card__short" aria-hidden="true">$roleShort</span>
    <span class="role-card__count">$($members.Count) чел.</span>
  </span>
  <span class="role-card__name">$roleName</span>
  <span class="role-card__desc">$roleDesc</span>
  <span class="role-card__people">$people</span>
  <span class="role-card__cta">Показать в списке <span aria-hidden="true">→</span></span>
</button>
"@
}
$RoleCardsHtml = ($RoleCards -join "`r`n")

# ---------------------------------------------------------
#  ПЛИТКИ СПИСКА ГРУППЫ
# ---------------------------------------------------------
$StudentCards = foreach ($student in $Students) {
  $number = '{0:D2}' -f $student.N
  $name = HtmlEncode $student.Name
  $url = HtmlEncode (Get-StudentUrl $student.N)
  $roleRaw = $student.Role
  $role = HtmlEncode $roleRaw
  $search = HtmlEncode ((($student.Name + ' ' + $roleRaw + ' ' + $student.Email + ' ' + $student.Vk + ' ' + $student.Tg) -replace '\s+', ' ').Trim().ToLowerInvariant())
  $activeAttr = if ($student.Role) { 'true' } else { 'false' }

  if ($student.Role) {
    $cardClass = 'student-card student-card--active'
    $roleBlock = '<span class="student-card__role"><span class="role-badge">' + $role + '</span></span>'
  } else {
    $cardClass = 'student-card'
    $roleBlock = '<span class="student-card__role" aria-hidden="true"></span>'
  }

  @"
<a class="$cardClass" href="$url" data-id="$($student.N)" data-name="$name" data-role="$role" data-active="$activeAttr" data-search="$search">
  <span class="student-card__top">
    <span class="student-card__num">$number</span>
    <span class="student-card__arrow" aria-hidden="true">→</span>
  </span>
  <span class="student-card__name">$name</span>
  $roleBlock
</a>
"@
}
$StudentCardsHtml = ($StudentCards -join "`r`n")

# ---------------------------------------------------------
#  ССЫЛКИ НА ЧАТЫ
# ---------------------------------------------------------
$ChatLinks = foreach ($chat in $Chats) {
  $url = HtmlEncode $chat.Url
  $name = HtmlEncode $chat.Name

  @"
<a class="chat-link" href="$url" target="_blank" rel="noopener" data-chat="$name">
  <img class="chat-link__icon" src="assets/icons/vk.png" alt="" width="24" height="24" />
  <span class="chat-link__name">$name</span>
  <span class="chat-link__arrow" aria-hidden="true">↗</span>
</a>
"@
}
$ChatLinksHtml = ($ChatLinks -join "`r`n")

# ---------------------------------------------------------
#  КАРТОЧКА КЛАССНОГО РУКОВОДИТЕЛЯ
# ---------------------------------------------------------
$TeacherPhone = Format-Phone $Teacher.PhoneRaw
$TeacherVkUrl = HtmlEncode (Get-VkUrl $Teacher.Vk)
$TeacherPhoneEncoded = HtmlEncode $TeacherPhone
$TeacherInitials = Get-Initials $Teacher.Name
$TeacherName = HtmlEncode $Teacher.Name
$TeacherVkDisplay = HtmlEncode ('@' + $Teacher.Vk.TrimStart('@'))
$TeacherCopyVk = New-CopyButton $TeacherVkDisplay 'Ник ВКонтакте' 'Ник ВКонтакте скопирован'

$TeacherCardHtml = @"
<div class="teacher-card">
  <div class="teacher-card__avatar" aria-hidden="true">$TeacherInitials</div>
  <div class="teacher-card__body">
    <span class="teacher-card__role">Классный руководитель</span>
    <h3 class="teacher-card__name">$TeacherName</h3>
    <div class="contact-list">
      <button class="contact contact--copy" type="button" data-copy="$TeacherPhoneEncoded" data-copy-label="Телефон" data-copy-toast="Телефон скопирован" aria-label="Скопировать номер $TeacherPhoneEncoded">
        <span class="contact__icon contact__icon--phone"><img src="assets/icons/phone.png" alt="" width="34" height="34" /></span>
        <span class="contact__text"><span class="contact__label">Телефон</span><span class="contact__value">$TeacherPhoneEncoded</span></span>
        <span class="contact__action">копировать</span>
      </button>
      <div class="contact">
        <span class="contact__icon"><img src="assets/icons/vk.png" alt="" width="34" height="34" /></span>
        <a class="contact__link" href="$TeacherVkUrl" target="_blank" rel="noopener">
          <span class="contact__label">ВКонтакте</span><span class="contact__value">$TeacherVkDisplay</span>
        </a>
        $TeacherCopyVk
      </div>
    </div>
    <p class="contact-hint">Нажмите на телефон или иконку справа — контакт скопируется.</p>
  </div>
</div>
"@

# ---------------------------------------------------------
#  ШАБЛОН ГЛАВНОЙ СТРАНИЦЫ
# ---------------------------------------------------------
$IndexTemplate = @'
<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{{GROUP}} — учебная группа | {{YEARS}}</title>
<meta name="description" content="Сайт учебной группы {{GROUP}}: актив и навигатор по ролям, календарь дней рождения, чаты ВКонтакте, классный руководитель и контакты студентов." />
<meta name="theme-color" content="#f4fafa" id="metaTheme" />
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml" />
<link rel="manifest" href="manifest.webmanifest" />
<link rel="apple-touch-icon" href="assets/icons/apple-touch-icon.png" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="default" />
<meta name="apple-mobile-web-app-title" content="{{GROUP}}" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="css/style.css" />
<script>(function(){try{var p=new URLSearchParams(location.search);var q=p.get('theme');var t=q==='dark'||q==='light'?q:localStorage.getItem('group_1r2_theme');if(!t){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);if(p.get('shot')==='1'){document.documentElement.setAttribute('data-shot','1');}}catch(e){}})();</script>
</head>
<body data-root="">
<a class="skip-link" href="#main">Перейти к содержимому</a>

<header class="site-header">
  <div class="container site-header__inner">
    <a class="brand" href="index.html" aria-label="{{GROUP}} — на главную">
      <span class="brand__mark">{{GROUP}}</span>
      <span class="brand__text">учебная группа</span>
    </a>
    <nav class="site-nav" id="siteNav" aria-label="Основная навигация">
      <a href="#active">Актив</a>
      <a href="#birthdays">Дни рождения</a>
      <a href="#chats">Чаты</a>
      <a href="#teacher"><span class="nav-full">Классный руководитель</span><span class="nav-short">Руководитель</span></a>
      <a href="#list">Список группы</a>
    </nav>
    <div class="header-controls">
      <button class="icon-btn view-toggle" id="viewToggle" type="button" aria-label="Открыть мобильную версию сайта" title="Мобильная версия сайта">
        <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.6"></rect><path d="M10.6 5.4h2.8"></path></svg>
      </button>
      <button class="app-install" id="installBtn" type="button" hidden>
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 3v12"></path><path d="m7 10 5 5 5-5"></path><path d="M5 21h14"></path></svg>
        <span>Установить</span>
      </button>
      <button class="icon-btn theme-toggle" id="themeToggle" type="button" aria-label="Переключить тему" aria-pressed="false" title="Светлая / тёмная тема">
        <svg class="icon-sun" viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path></svg>
        <svg class="icon-moon" viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"></path></svg>
      </button>
      <button class="icon-btn menu-toggle" id="menuToggle" type="button" aria-label="Открыть меню" aria-expanded="false" aria-controls="siteNav">
        <span class="menu-toggle__bars" aria-hidden="true"><span></span><span></span><span></span></span>
      </button>
    </div>
  </div>
</header>

<main id="main">
  <section class="hero">
    <div class="container hero__inner">
      <div class="hero__copy">
        <span class="eyebrow">Учебная группа · {{YEARS}}</span>
        <h1 class="hero__title">{{GROUP}}</h1>
        <p class="hero__lead">{{LEAD}}</p>
        <div class="hero__stats" aria-label="Коротко о группе">
          <div class="hero__stat"><b id="statStudents">{{STUDENT_COUNT}}</b><span>студентов</span></div>
          <div class="hero__stat"><b id="statActive">{{ACTIVE_COUNT}}</b><span>в активе</span></div>
          <div class="hero__stat"><b id="statChats">{{CHAT_COUNT}}</b><span>чатов</span></div>
        </div>
      </div>
      <div class="hero__deco" aria-hidden="true">
        <span class="hero__deco-year">2026</span>
        <span class="hero__deco-line"></span>
        <span class="hero__deco-year">2030</span>
      </div>
    </div>
  </section>

  <div class="container">
    <div class="birthday-banner" id="birthdayBanner" hidden></div>
  </div>

  <section class="section section--active" id="active">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Наша команда</span>
        <h2 class="section-title">Актив группы</h2>
        <p class="section-sub">Люди, которые помогают группе: кто за что отвечает.</p>
      </div>
      <div class="active-grid" id="activeGrid">
{{ACTIVE_CARDS}}
      </div>

      <div class="role-block">
        <div class="role-block__head">
          <span class="section-kicker">Навигатор по группе</span>
          <h3 class="role-block__title">Кто есть кто</h3>
          <p class="role-block__sub">Нажмите на роль — узнаете, чем занимается человек, и сразу отфильтруете список группы.</p>
        </div>
        <div class="role-grid" id="roleGrid">
{{ROLE_CARDS}}
        </div>
      </div>
    </div>
  </section>

  <section class="section section--birthdays" id="birthdays">
    <div class="container">
      <div class="section-head section-head--row">
        <div>
          <span class="section-kicker">Календарь</span>
          <h2 class="section-title">Ближайшие дни рождения</h2>
          <p class="section-sub">Только то, что важно не пропустить: дни рождения на текущий и следующий месяц.</p>
        </div>
        <div class="birthday-cake" aria-hidden="true">🎂</div>
      </div>
      <div class="birthday-list" id="birthdayList"></div>
      <noscript><p class="list-status">Включите JavaScript, чтобы увидеть календарь дней рождения.</p></noscript>
      <p class="list-status birthday-period" id="birthdayPeriod"></p>
    </div>
  </section>

  <section class="section" id="chats">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">ВКонтакте</span>
        <h2 class="section-title">Чаты группы</h2>
        <p class="section-sub">Нажмите на название — откроется чат. Сами ссылки не показываем.</p>
      </div>
      <div class="chat-grid" id="chatGrid">
{{CHAT_LINKS}}
      </div>
    </div>
  </section>

  <section class="section section--teacher" id="teacher">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Всегда на связи</span>
        <h2 class="section-title">Классный руководитель</h2>
        <p class="section-sub">По вопросам учёбы и группы.</p>
      </div>
      <div id="teacherCard">
{{TEACHER_CARD}}
      </div>
    </div>
  </section>

  <section class="section section--list" id="list">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Все студенты</span>
        <h2 class="section-title">Список группы</h2>
        <p class="section-sub">Найдите нужного человека по имени или роли — или нажмите на карточку, чтобы открыть контакты.</p>
      </div>

      <div class="list-toolbar">
        <label class="search-box">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
          <input type="search" id="studentSearch" placeholder="Найти студента или роль…" autocomplete="off" aria-label="Поиск по списку группы" />
          <button class="search-clear" id="searchClear" type="button" aria-label="Очистить поиск" hidden>×</button>
        </label>
        <div class="filter-chips" id="filterChips" role="group" aria-label="Фильтры списка группы">
          <button class="chip is-active" type="button" data-filter="all">Все <span>{{STUDENT_COUNT}}</span></button>
          <button class="chip" type="button" data-filter="active">Актив <span>{{ACTIVE_COUNT}}</span></button>
          <button class="chip" type="button" data-filter="culture">Культорги <span>{{CULTURE_COUNT}}</span></button>
          <button class="chip" type="button" data-filter="responsible">Ответственные</button>
          <button class="chip" type="button" data-filter="none">Без роли</button>
        </div>
      </div>

      <p class="list-status" id="listStatus">Показано {{STUDENT_COUNT}} из {{STUDENT_COUNT}}</p>

      <div class="student-grid" id="studentGrid">
{{STUDENT_CARDS}}
      </div>

      <div class="no-results" id="noResults" hidden>
        <span class="no-results__icon" aria-hidden="true">🔎</span>
        <p>Никого не нашли. Попробуйте другое имя или сбросьте фильтр.</p>
        <button class="btn-text" id="resetFilters" type="button">Сбросить поиск и фильтры</button>
      </div>

      <p class="grid-note">Всего в группе: <strong id="studentCount">{{STUDENT_COUNT}}</strong> человек.</p>
    </div>
  </section>
</main>

<footer class="site-footer">
  <div class="container site-footer__inner">
    <div class="site-footer__brand">{{GROUP}}</div>
    <div class="site-footer__meta">
      <p class="site-footer__years">{{YEARS}} <span>· годы обучения</span></p>
      <p class="site-footer__credit">Сайт создан Лешковой Ульяной</p>
    </div>
  </div>
  <div class="container site-footer__legal">
    <p class="site-footer__note">{{FOOTER_NOTE}}</p>
    <p class="site-footer__links">
      <button class="footer-link" id="footerInstall" type="button">Установить приложение</button>
      <button class="footer-link" id="footerView" type="button">Мобильная версия</button>
      <a class="footer-link" href="admin.html">Управление сайтом</a>
      <a class="footer-link" href="#main">Наверх ↑</a>
    </p>
  </div>
</footer>

<button class="to-top" id="toTop" type="button" aria-label="Вернуться наверх" title="Наверх">↑</button>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script src="data/group-data.js"></script>
<script src="js/script.js"></script>
</body>
</html>
'@

# ---------------------------------------------------------
#  ШАБЛОН ЛИЧНОЙ СТРАНИЦЫ (динамическая, данные из group-data.js)
# ---------------------------------------------------------
$PersonTemplate = @'
<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{{TITLE}}</title>
<meta name="description" content="Личная страница студента группы {{GROUP}}: дата рождения и контакты." />
<meta name="theme-color" content="#f4fafa" id="metaTheme" />
<link rel="icon" href="{{ROOT}}assets/favicon.svg" type="image/svg+xml" />
<link rel="manifest" href="{{ROOT}}manifest.webmanifest" />
<link rel="apple-touch-icon" href="{{ROOT}}assets/icons/apple-touch-icon.png" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="default" />
<meta name="apple-mobile-web-app-title" content="{{GROUP}}" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="{{ROOT}}css/style.css" />
<script>(function(){try{var p=new URLSearchParams(location.search);var q=p.get('theme');var t=q==='dark'||q==='light'?q:localStorage.getItem('group_1r2_theme');if(!t){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);if(p.get('shot')==='1'){document.documentElement.setAttribute('data-shot','1');}}catch(e){}})();</script>
</head>
<body class="person-page" data-root="{{ROOT}}" data-student-id="{{ID}}">
<a class="skip-link" href="#main">Перейти к содержимому</a>

<header class="site-header site-header--compact">
  <div class="container site-header__inner">
    <a class="brand" href="{{ROOT}}index.html" aria-label="{{GROUP}} — на главную">
      <span class="brand__mark">{{GROUP}}</span>
      <span class="brand__text">учебная группа</span>
    </a>
    <div class="header-controls">
      <button class="icon-btn view-toggle" id="viewToggle" type="button" aria-label="Открыть мобильную версию сайта" title="Мобильная версия сайта">
        <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.6"></rect><path d="M10.6 5.4h2.8"></path></svg>
      </button>
      <button class="icon-btn theme-toggle" id="themeToggle" type="button" aria-label="Переключить тему" aria-pressed="false" title="Светлая / тёмная тема">
        <svg class="icon-sun" viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path></svg>
        <svg class="icon-moon" viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"></path></svg>
      </button>
    </div>
  </div>
</header>

<main id="main" class="person-main">
  <div class="container">
    <div id="personRoot">
      <article class="person-card person-card--loading">
        <p class="person-loading">Загружаем страницу…</p>
      </article>
    </div>
    <a class="back-link back-link--bottom" href="{{ROOT}}index.html#list"><span aria-hidden="true">←</span> Вернуться к списку группы</a>
  </div>
</main>

<footer class="site-footer">
  <div class="container site-footer__inner">
    <div class="site-footer__brand">{{GROUP}}</div>
    <div class="site-footer__meta">
      <p class="site-footer__years">{{YEARS}} <span>· годы обучения</span></p>
      <p class="site-footer__credit">Сайт создан Лешковой Ульяной</p>
    </div>
  </div>
  <div class="container site-footer__legal">
    <p class="site-footer__note">{{FOOTER_NOTE}}</p>
    <p class="site-footer__links">
      <button class="footer-link" id="footerView" type="button">Мобильная версия</button>
      <a class="footer-link" href="{{ROOT}}index.html#list">Список группы</a>
      <a class="footer-link" href="{{ROOT}}index.html">На главную</a>
    </p>
  </div>
</footer>

<button class="to-top" id="toTop" type="button" aria-label="Вернуться наверх" title="Наверх">↑</button>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script src="{{ROOT}}data/group-data.js"></script>
<script src="{{ROOT}}js/script.js"></script>
</body>
</html>
'@

# ---------------------------------------------------------
#  СБОРКА ГЛАВНОЙ СТРАНИЦЫ
# ---------------------------------------------------------
$ActiveCount = @($Students | Where-Object { $_.Role }).Count
$CultureCount = @($Students | Where-Object { $_.Role -match 'Культорг' }).Count

$IndexHtml = $IndexTemplate
$IndexHtml = $IndexHtml.Replace('{{GROUP}}', (HtmlEncode $Meta.Group))
$IndexHtml = $IndexHtml.Replace('{{YEARS}}', (HtmlEncode $Meta.Years))
$IndexHtml = $IndexHtml.Replace('{{LEAD}}', (HtmlEncode $Meta.Lead))
$IndexHtml = $IndexHtml.Replace('{{FOOTER_NOTE}}', (HtmlEncode $Meta.FooterNote))
$IndexHtml = $IndexHtml.Replace('{{ACTIVE_CARDS}}', $ActiveCardsHtml)
$IndexHtml = $IndexHtml.Replace('{{ROLE_CARDS}}', $RoleCardsHtml)
$IndexHtml = $IndexHtml.Replace('{{CHAT_LINKS}}', $ChatLinksHtml)
$IndexHtml = $IndexHtml.Replace('{{TEACHER_CARD}}', $TeacherCardHtml)
$IndexHtml = $IndexHtml.Replace('{{STUDENT_CARDS}}', $StudentCardsHtml)
$IndexHtml = $IndexHtml.Replace('{{STUDENT_COUNT}}', [string]$Students.Count)
$IndexHtml = $IndexHtml.Replace('{{ACTIVE_COUNT}}', [string]$ActiveCount)
$IndexHtml = $IndexHtml.Replace('{{CULTURE_COUNT}}', [string]$CultureCount)
$IndexHtml = $IndexHtml.Replace('{{CHAT_COUNT}}', [string]$Chats.Count)

[System.IO.File]::WriteAllText((Join-Path $Root 'index.html'), $IndexHtml, $Utf8)
Write-Output 'Готово: index.html'

# ---------------------------------------------------------
#  СБОРКА ДИНАМИЧЕСКОЙ ЛИЧНОЙ СТРАНИЦЫ + СТАРЫХ АДРЕСОВ
# ---------------------------------------------------------
function Build-PersonPage([string]$title, [string]$id, [string]$root, [string]$outputPath) {
  $html = $PersonTemplate
  $html = $html.Replace('{{TITLE}}', (HtmlEncode $title))
  $html = $html.Replace('{{ID}}', $id)
  $html = $html.Replace('{{ROOT}}', $root)
  $html = $html.Replace('{{GROUP}}', (HtmlEncode $Meta.Group))
  $html = $html.Replace('{{YEARS}}', (HtmlEncode $Meta.Years))
  $html = $html.Replace('{{FOOTER_NOTE}}', (HtmlEncode $Meta.FooterNote))
  [System.IO.File]::WriteAllText($outputPath, $html, $Utf8)
}

Build-PersonPage 'Личная страница — 1Р2' '' '' (Join-Path $Root 'student.html')
Write-Output 'Готово: student.html (динамическая страница)'

foreach ($student in $Students) {
  $number = '{0:D2}' -f $student.N
  $title = $student.Name + ' — ' + $Meta.Group
  $path = Join-Path $StudentsDir ($number + '.html')
  Build-PersonPage $title ([string]$student.N) '../' $path
  Write-Output ("Готово: students\{0}.html — {1}" -f $number, $student.Name)
}

Write-Output ''
Write-Output ("Всего: 1 главная, 1 динамическая личная страница, {0} старых адресов студентов." -f $Students.Count)

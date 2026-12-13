export const policy = {
  title: 'Privacy - Nostragoalus',
  heading: 'Privacy',
  intro:
    'This page covers this site, the game at goal.arzaroth.com and the Android app. No analytics, no ads, no trackers and no crash reporting run in any of them.',
  sections: [
    {
      heading: 'This site',
      body: [
        'nostragoalus.marcdown.dev is a set of static pages. It has no accounts and sets no cookies. Scripts from this site control the banner, stars, screenshots and theme. The theme follows your device. If you switch to the opposite theme, the site remembers your choice in your browser until you switch back or clear site data.',
        'Cloudflare serves the pages and the Android download. Like any host, it handles your IP address and browser details to answer each request.',
      ],
    },
    {
      heading: 'Your account',
      body: [
        'An account on goal.arzaroth.com holds your email address, your display name and, if you set one, a password stored as a hash. Passkeys are stored as public keys. Two-factor sign-in stores its secret and backup codes.',
        'When you choose a password, the first characters of its hash are sent to Have I Been Pwned to check it against known breaches. The password itself is never sent.',
        'If you sign in through a single sign-on provider, the server keeps the tokens that provider issues. Your picture is the one the provider gives you, kept as a copy or as a link to the provider\'s image host.',
        'Each signed-in device is a session that records its IP address and browser. You can see and end your sessions on the account page. A session lasts 90 days from its last use.',
        'If you turn on notifications, the server stores the push address your browser gives it, and that browser\'s name.',
      ],
    },
    {
      heading: 'What you do in the game',
      body: [
        'The server stores your predictions, your champion and top-scorer picks, your leagues, your reactions, your achievements, your roadmap suggestions and votes, your notification settings and your avatar.',
        'Rankings and profiles are public. Anyone, signed in or not, can see your display name, your avatar, your rank, your champion and top-scorer picks, and your predictions once a match has kicked off. Administrators can see predictions before kickoff.',
        'A private profile takes you out of the global rankings and limits your profile to league mates and administrators. Boards of the leagues you joined still rank you.',
        'The owner and the moderators of a league can export the email addresses of the members holding its prizes, to hand the prizes over.',
        'Every prediction is also entered in a public ledger that lets anyone check no pick was changed after kickoff. It shows your picks, once the match has started, under a code derived from your account, not under your name.',
      ],
    },
    {
      heading: 'Chat, direct messages and voice',
      body: [
        'Message text and images are encrypted on your device. The server stores ciphertext and holds no key to it. Your private key stays on your device. If you save a recovery code, the server keeps a copy of the key encrypted under that code.',
        'As with any web app, this rests on the code the server sends your browser. The about page of the game publishes a fingerprint of that code, so a change can be noticed.',
        'The server does see who sent a message, to which room and when, its size, which message it answers, who it mentions, when it was edited, its emoji reactions, read markers, reports, and who took part in a voice call and when.',
        'When a message contains a link, the app of each reader asks the server to fetch that page for a preview, so the server learns the link. Preview images, and images posted as links, load from their own host in the browser of whoever reads them.',
        'Voice calls run between the participants, so people in a call with you can learn your IP address. Setting up a call contacts a public Google STUN server, and a relay run by this project when a direct path fails.',
      ],
    },
    {
      heading: 'Other services your browser or the server contacts',
      body: [
        'Your browser loads map tiles from OpenStreetMap, and flags, crests and player photos from FIFA, UEFA and ESPN. The about page loads logos from the sites of the projects it credits, and the API documentation loads its viewer from jsDelivr. A match with media attached loads a video player from YouTube, Twitch, Vimeo, Dailymotion or another host an administrator chose. An avatar can be a link to an outside image host. Each of these hosts sees your IP address when your browser loads from it.',
        'If you turn on notifications, they travel through the push service of your browser vendor.',
        'The server reads match data and odds from public feeds without sending anything about you. It sends email through a mail provider. When a share image needs a character its fonts lack, it asks Google Fonts for one and sends the text being drawn, which can include a display name.',
      ],
    },
    {
      heading: 'Cookies and storage on your device',
      body: [
        'The game sets a session cookie, short-lived cookies for sign-in steps such as two-factor and re-authentication, and cookies remembering your language, competition, league and skin. It keeps display preferences such as the theme in local storage and your chat key in IndexedDB, and installs a service worker for offline use and notifications. None of these are used for advertising or tracking.',
      ],
    },
    {
      heading: 'The Android app',
      body: [
        'The app talks to the same server and stores the same data. It asks for network access, and for the microphone when you join a voice call. It loads map tiles from OpenStreetMap. It contains no analytics or crash-reporting library, and it checks for an update only when you ask it to.',
      ],
    },
    {
      heading: 'Deleting your data',
      body: [
        'You can delete your account from the account page. That removes your account, your sessions, your predictions, your picks and your direct-message conversations, for both people in them.',
        'Some things stay. Messages you sent in league chats stay, still encrypted, with your name detached. The record of league calls you joined stays. Leagues and roadmap suggestions you created stay without your name. Your avatar file is not erased. Your entries in the public prediction ledger and in the log of chat keys stay under their code, because removing them would break the proof for everyone else.',
        'When email verification is on, accounts left unverified for 7 days are deleted. Backups can hold deleted data until they rotate out.',
        'There is no export button yet. Write to the address below for a copy of your data, or with a question about what stays.',
      ],
    },
    {
      heading: 'Other servers',
      body: [
        'Nostragoalus is open source, and anyone can run their own copy. This page describes only goal.arzaroth.com.',
      ],
    },
  ],
  contactHeading: 'Contact',
  contact: 'Questions about this page or your data:',
  issues: 'or open an issue on GitHub',
  updated: 'Last updated',
};

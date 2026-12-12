export const policy = {
  title: 'Privacy - Nostragoalus',
  heading: 'Privacy',
  intro:
    'This page covers this site, the game at goal.arzaroth.com and the Android app. No analytics, no ads, no trackers and no crash reporting run in any of them.',
  sections: [
    {
      heading: 'This site',
      body: [
        'nostragoalus.marcdown.dev is a set of static pages. It sets no cookies, runs no scripts, has no accounts and stores nothing in your browser.',
        'Cloudflare serves the pages and the Android download. Like any host, it handles your IP address and browser details to answer each request.',
      ],
    },
    {
      heading: 'Your account',
      body: [
        'An account on goal.arzaroth.com holds your email address, your display name and, if you set one, a password stored as a hash. Passkeys are stored as public keys. Two-factor sign-in stores its secret and backup codes.',
        'If you sign in through a single sign-on provider, the server keeps the tokens that provider issues and a copy of your profile picture.',
        'Each signed-in device is a session that records its IP address and browser. You can see and end your sessions on the account page. A session lasts 90 days from its last use.',
      ],
    },
    {
      heading: 'What you do in the game',
      body: [
        'The server stores your predictions, your champion and top-scorer picks, your leagues, your reactions, your achievements, your roadmap votes, your notification settings and your avatar.',
        'Other players see your display name, your avatar, your rank and your predictions once a match has locked. A private profile takes you out of the global rankings and limits your profile to league mates and administrators. Boards of the leagues you joined still rank you.',
      ],
    },
    {
      heading: 'Chat, direct messages and voice',
      body: [
        'Message text and images are encrypted on your device, so the server stores ciphertext it cannot read. Your private key stays on your device. If you save a recovery code, the server keeps a copy of the key encrypted under that code.',
        'The server does see who sent a message, to which room and when, its size, emoji reactions, read markers, reports and the participants and times of voice calls.',
        'When you post a link, the server fetches that page to build a preview. Images posted as links load from their own host in the browser of whoever reads them.',
        'Voice calls run between the participants, so people in a call with you can learn your IP address. Setting up a call contacts a public Google STUN server, and a relay run by this project when a direct path fails.',
      ],
    },
    {
      heading: 'Other services your browser or the server contacts',
      body: [
        'Your browser loads map tiles from OpenStreetMap, flags from FIFA, logos on the about page from Simple Icons, the API documentation viewer from jsDelivr, and a video player from YouTube, Twitch, Vimeo or Dailymotion when a match has media attached. If you turn on notifications, they travel through the push service of your browser vendor.',
        'The server reads match data and odds from public feeds without sending anything about you. It sends email through a mail provider. When a share image needs a character its fonts lack, it asks Google Fonts for one and sends the text being drawn, which can include a display name.',
      ],
    },
    {
      heading: 'Cookies and storage on your device',
      body: [
        'The game sets a session cookie, a trusted-device cookie for two-factor sign-in, and cookies remembering your language, competition, league and theme. It keeps display preferences in local storage and your chat key in IndexedDB, and installs a service worker for offline use and notifications. None of these are used for advertising or tracking.',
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
        'You can delete your account from the account page. That removes your account, your predictions and your picks. Messages you sent and the record of calls you joined stay, still encrypted, with your name detached.',
        'When email verification is on, accounts left unverified for 7 days are deleted. Backups can hold deleted data until they rotate out.',
        'There is no export button yet. Write to the address below for a copy of your data.',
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

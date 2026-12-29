import React from 'react';
export type { ScreenProps } from './AppScreens';
import { ScreenProps, ChatListScreen, DiscordScreen, SnapchatScreen, InstagramScreen, XScreen, TikTokScreen, ThreadsScreen, FacebookScreen, RedditScreen, LinkedInScreen, PinterestScreen, YouTubeScreen, NetflixScreen, ShahidScreen, PrimeScreen, TwitchScreen, KickScreen, MapsScreen, RideScreen, StoreScreen, FoodScreen, FinanceScreen, TradingScreen, MusicScreen, AIScreen, BrowserScreen } from './AppScreens';
import { ClockScreen, CalendarScreen, PhotosScreen, CameraScreen, StocksScreen, NewsScreen, PodcastsScreen, AppStoreScreen, HealthScreen, ShortcutsScreen, MailScreen, PhoneScreen, TVScreen, VideoCallScreen, WeatherScreen, CalculatorScreen, FilesScreen, VoiceMemosScreen, FitnessScreen, WalletScreen } from './AppScreensExtra';
import { BooksScreen, ContactsScreen, FindMyScreen, FreeformScreen, JournalScreen, AppleStoreScreen, TranslateScreen, CanvaScreen, ShazamScreen, AthkarScreen, DuolingoScreen, StravaScreen } from './AppScreensMore';
import { NotionScreen, GovScreen, ClassifiedsScreen, TravelScreen, DocsScreen, SettingsScreen, NotesScreen, RemindersScreen } from './AppScreensWork';
import { PhotosApp, CameraApp, MapsApp, TVApp } from './page1/P1Visual';
import { ClockApp, CalendarApp } from './page1/P1ClockCalendar';
import { NotesApp, RemindersApp, MailApp } from './page1/P1NotesMail';
import { StocksApp, NewsApp, PodcastsApp } from './page1/P1Media2';
import { AppStoreApp, HealthApp, SettingsApp, ShortcutsApp } from './page1/P1System';
import { PhoneApp, SafariApp, MessagesApp } from './page1/P1Dock';
import { MusicApp } from './page1/P1Music';
import { WhatsAppApp, TelegramApp, MessengerApp, DiscordApp, SnapchatApp, InstagramApp, TikTokApp, FacebookApp, ThreadsApp, LinkedInApp, RedditApp, PinterestApp } from './page2/P2Social';
import { XApp } from './page2/P2X';
import { SnapApp } from './page2/P2Snap';
import { YouTubeApp, NetflixApp, ShahidApp, PrimeVideoApp, TwitchApp } from './page2/P2Video';
import { KickApp } from './page2/P2Kick';
import { SpotifyApp, AnghamiApp, SoundCloudApp, ZoomApp, FaceTimeApp } from './page2/P2AudioCall';
import { GmailApp, GoogleApp, ChromeApp, GeminiApp, GoogleMapsApp, GoogleTranslateApp } from './page3/P3GoogleA';
import { GoogleDriveApp, GooglePhotosApp, GoogleCalendarApp, GoogleKeepApp, GoogleDocsApp, GoogleMeetApp } from './page3/P3GoogleB';
import { P3_SHOP_SCREENS } from './page3/P3Shop';
import { P4_FOOD_SCREENS } from './page4/P4Food';
import { P4_RIDE_SCREENS } from './page4/P4Ride';
import { P4_CLASSIFIEDS_SCREENS } from './page4/P4Classifieds';
import { P4_FINANCE_SCREENS } from './page4/P4Finance';
import { P4_TRADING_SCREENS } from './page4/P4Trading';
import { P4_GOV_SCREENS } from './page4/P4Gov';
import { P4_TRAVEL_SCREENS } from './page4/P4Travel';
import { P4_ATHKAR_SCREENS } from './page4/P4Athkar';
import { ChatGptApp, ClaudeApp } from './page5/P5AI';
import DuolingoApp from './page5/P5Duolingo';
import { NotionApp } from './page5/P5Notion';
import { DropboxApp } from './page5/P5Dropbox';
import { CanvaApp } from './page5/P5Canva';
import { FreeformApp } from './page5/P5Freeform';
import { JournalApp } from './page5/P5Journal';
import { StravaApp } from './page5/P5Strava';
import { WeatherApp } from './page5/P5Weather';
import { CalculatorApp } from './page5/P5Calculator';
import { FilesApp } from './page5/P5Files';
import { VoiceMemosApp } from './page5/P5VoiceMemos';
import { FitnessApp } from './page5/P5Fitness';
import { WalletApp } from './page5/P5Wallet';
import { BooksApp } from './page5/P5Books';
import { ContactsApp } from './page5/P5Contacts';
import { FindMyApp } from './page5/P5FindMy';
import { AppleStoreApp } from './page5/P5AppleStore';
import { ShazamApp } from './page5/P5Shazam';
import { TranslateApp } from './page5/P5Translate';

const P4_SCREENS: Record<string, React.FC<ScreenProps>> = {
    ...P4_FOOD_SCREENS, ...P4_RIDE_SCREENS, ...P4_CLASSIFIEDS_SCREENS, ...P4_FINANCE_SCREENS, ...P4_TRADING_SCREENS,
    ...P4_GOV_SCREENS, ...P4_TRAVEL_SCREENS, ...P4_ATHKAR_SCREENS,
};
const P5_SCREENS: Record<string, React.FC<ScreenProps>> = {
    chatgpt: ChatGptApp, claude: ClaudeApp, duolingo: DuolingoApp,
    notion: NotionApp, dropbox: DropboxApp, canva: CanvaApp,
    freeform: FreeformApp, journal: JournalApp, strava: StravaApp, weather: WeatherApp, calculator: CalculatorApp, files: FilesApp, 'voice-memos': VoiceMemosApp,
    fitness: FitnessApp, wallet: WalletApp, books: BooksApp, contacts: ContactsApp, 'find-my': FindMyApp, 'apple-store': AppleStoreApp, shazam: ShazamApp, 'translate-apple': TranslateApp,
};

const P3_SCREENS: Record<string, React.FC<ScreenProps>> = {
    ...P3_SHOP_SCREENS,
    gmail: GmailApp, google: GoogleApp, chrome: ChromeApp, gemini: GeminiApp, 'google-maps': GoogleMapsApp, 'google-translate': GoogleTranslateApp,
    'google-drive': GoogleDriveApp, 'google-photos': GooglePhotosApp, 'google-calendar': GoogleCalendarApp, 'google-keep': GoogleKeepApp, 'google-docs': GoogleDocsApp, googlemeet: GoogleMeetApp,
};

const P2_SCREENS: Record<string, React.FC<ScreenProps>> = {
    whatsapp: WhatsAppApp, telegram: TelegramApp, messenger: MessengerApp, discord: DiscordApp, snapchat: SnapApp, instagram: InstagramApp, x: XApp, tiktok: TikTokApp, facebook: FacebookApp, threads: ThreadsApp, linkedin: LinkedInApp, reddit: RedditApp, pinterest: PinterestApp,
    youtube: YouTubeApp, netflix: NetflixApp, shahid: ShahidApp, 'prime-video': PrimeVideoApp, twitch: TwitchApp, kick: KickApp,
    spotify: SpotifyApp, anghami: AnghamiApp, soundcloud: SoundCloudApp, zoom: ZoomApp, facetime: FaceTimeApp,
};

const P1_SCREENS: Record<string, React.FC<ScreenProps>> = {
    calendar: CalendarApp, photos: PhotosApp, camera: CameraApp, maps: MapsApp, tv: TVApp, clock: ClockApp, notes: NotesApp, stocks: StocksApp, news: NewsApp, podcasts: PodcastsApp, appstore: AppStoreApp, health: HealthApp, settings: SettingsApp, shortcuts: ShortcutsApp, mail: MailApp, reminders: RemindersApp, phone: PhoneApp, safari: SafariApp, messages: MessagesApp, music: MusicApp,
};


export const AppScreen: React.FC<ScreenProps> = (props) => {
    const { app } = props;
    const P1 = P1_SCREENS[app.id];
    if (P1) return <P1 {...props} />;
    const P2 = P2_SCREENS[app.id];
    if (P2) return <P2 {...props} />;
    const P3 = P3_SCREENS[app.id];
    if (P3) return <P3 {...props} />;
    const P4 = P4_SCREENS[app.id];
    if (P4) return <P4 {...props} />;
    const P5 = P5_SCREENS[app.id];
    if (P5) return <P5 {...props} />;
    switch (app.screen) {
        case 'whatsapp': return <ChatListScreen {...props} variant="whatsapp" />;
        case 'telegram': return <ChatListScreen {...props} variant="telegram" />;
        case 'messages': return <ChatListScreen {...props} variant={app.id === 'messenger' ? 'messenger' : 'messages'} />;
        case 'discord': return <DiscordScreen {...props} />;
        case 'snapchat': return <SnapchatScreen {...props} />;
        case 'instagram': return <InstagramScreen {...props} />;
        case 'x': return <XScreen {...props} />;
        case 'tiktok': return <TikTokScreen {...props} />;
        case 'threads': return <ThreadsScreen {...props} />;
        case 'facebook': return <FacebookScreen {...props} />;
        case 'reddit': return <RedditScreen {...props} />;
        case 'linkedin': return <LinkedInScreen {...props} />;
        case 'pinterest': return <PinterestScreen {...props} />;
        case 'youtube': return <YouTubeScreen {...props} />;
        case 'netflix': return <NetflixScreen {...props} />;
        case 'shahid': return <ShahidScreen {...props} />;
        case 'prime': return <PrimeScreen {...props} />;
        case 'twitch': return <TwitchScreen {...props} />;
        case 'kick': return <KickScreen {...props} />;
        case 'maps': return <MapsScreen {...props} />;
        case 'ride': return <RideScreen {...props} />;
        case 'store': return <StoreScreen {...props} />;
        case 'food': return <FoodScreen {...props} />;
        case 'finance': return <FinanceScreen {...props} />;
        case 'trading': return <TradingScreen {...props} />;
        case 'music': return <MusicScreen {...props} />;
        case 'ai': return <AIScreen {...props} />;
        case 'browser': return <BrowserScreen {...props} />;
        case 'clock': return <ClockScreen {...props} />;
        case 'calendarapp': return <CalendarScreen {...props} />;
        case 'photos': return <PhotosScreen {...props} />;
        case 'camera': return <CameraScreen {...props} />;
        case 'stocks': return <StocksScreen {...props} />;
        case 'news': return <NewsScreen {...props} />;
        case 'podcasts': return <PodcastsScreen {...props} />;
        case 'appstore': return <AppStoreScreen {...props} />;
        case 'health': return <HealthScreen {...props} />;
        case 'shortcuts': return <ShortcutsScreen {...props} />;
        case 'mail': return <MailScreen {...props} />;
        case 'phone': return <PhoneScreen {...props} />;
        case 'tv': return <TVScreen {...props} />;
        case 'videocall': return <VideoCallScreen {...props} />;
        case 'weather': return <WeatherScreen {...props} />;
        case 'calculator': return <CalculatorScreen {...props} />;
        case 'files': return <FilesScreen {...props} />;
        case 'dropbox': return <FilesScreen {...props} />;
        case 'voicememo': return <VoiceMemosScreen {...props} />;
        case 'fitness': return <FitnessScreen {...props} />;
        case 'wallet': return <WalletScreen {...props} />;
        case 'books': return <BooksScreen {...props} />;
        case 'contacts': return <ContactsScreen {...props} />;
        case 'findmy': return <FindMyScreen {...props} />;
        case 'freeform': return <FreeformScreen {...props} />;
        case 'journal': return <JournalScreen {...props} />;
        case 'applestore': return <AppleStoreScreen {...props} />;
        case 'translate': return <TranslateScreen {...props} />;
        case 'canva': return <CanvaScreen {...props} />;
        case 'shazam': return <ShazamScreen {...props} />;
        case 'athkar': return <AthkarScreen {...props} />;
        case 'duolingo': return <DuolingoScreen {...props} />;
        case 'strava': return <StravaScreen {...props} />;
        case 'notion': return <NotionScreen {...props} />;
        case 'gov': return <GovScreen {...props} />;
        case 'classifieds': return <ClassifiedsScreen {...props} />;
        case 'travel': return <TravelScreen {...props} />;
        case 'docs': return <DocsScreen {...props} />;
        case 'settings': return <SettingsScreen {...props} />;
        case 'notes': return <NotesScreen {...props} />;
        case 'reminders': return <RemindersScreen {...props} />;
        default: return <div style={{ padding: 80, color: '#fff', background: '#111', height: '100%' }}>{app.name}</div>;
    }
};

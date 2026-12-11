/* Ebon Tide Studios: the game list. The home page grid, the signup checkboxes and every page at
 * /games/<id>/ are built from this file, so adding a game only means adding an entry here.
 * See README.md for the steps. Text missing in a language falls back to English.
 *
 * Fields:
 *   id        url name, lowercase-with-dashes. The page will be /games/<id>/
 *   status    'live' (has a Play button), 'soon' ("Coming soon" + notify signup) or 'future'
 *             (listed under Future projects on the home page, no button, no game page link)
 *   featured  true for the game shown big at the top of the home page (one game)
 *   playUrl   where Play goes. ?lang=<code> is added automatically.
 *   cover     16:10 card art.   hero: tall phone screenshot.   clip: optional 9:16 .mp4
 *   art       optional cut-out (transparent) shown big on the home page instead of the phone when featured.
 *             A live game with no clip or hero shows its cover on its own page.
 *   shots     tall screenshots for the game page (optional)
 *   theme     the game's own look on its card, banner and page (the studio look stays around it):
 *             bg (CSS background), a1/a2 (button gradient), edge (button shadow), btnInk (button text),
 *             hot (badge colour), font (display font name; must be loaded in site.css)
 *   privacy   optional: the game's own privacy policy page, linked from its game page
 *   text      per language: name, genre, hook, short, tagline, how: [[title, line], ...]
 */

/* Monster Fusion Tycoon's Play address. The game is moving to https://monsterfusion.ebontidestudios.com/
 * Keep the current address until Eugene says the move is live, then change this one line (brief 001). */
var MFT_URL = 'https://monster-fusion-0125bf.netlify.app/';

window.ETS_GAMES = [
  {
    id: 'orbit-rush',
    status: 'live',
    playUrl: 'https://ets-orbit-rush.netlify.app/',
    theme: { bg: 'linear-gradient(170deg, #2f6bff, #6a3df5 48%, #b04bf0 78%, #ff4fa0)', a1: '#ffe86b', a2: '#ffb01f', edge: '#d98a00', btnInk: '#5a2a00', hot: '#ff4fa0', font: 'Lilita One' },
    cover: '/assets/img/covers/orbit-rush.svg',
    hero: '/assets/img/or-play.jpg',
    clip: '/media/orbit-rush.mp4',
    shots: ['/assets/img/or-menu.jpg', '/assets/img/or-play.jpg', '/assets/img/or-loss.jpg', '/assets/img/or-shop.jpg'],
    text: {
      en: {
        name: 'Orbit Rush',
        genre: 'Arcade · One tap · Free',
        hook: 'One tap. One orbit. Land in the next ring and see how far you can go.',
        short: 'A one-tap arcade game. Time your release, chain perfect landings, hit FEVER.',
        tagline: 'Your dot is spinning around a ring. Tap to let go, fly into the next ring, and keep the chain alive.',
        how: [['Tap to release', 'Let go of the ring at the right moment.'],
              ['Land it perfect', 'Hit the centre to build your combo.'],
              ['Hit FEVER', 'Chain 5 perfects and the whole screen lights up.'],
              ['Unlock worlds', 'Earn coins and XP for new colours, skins and worlds.']]
      },
      es: {
        genre: 'Arcade · Un toque · Gratis',
        hook: 'Un toque. Una órbita. Aterriza en el siguiente anillo y descubre hasta dónde llegas.',
        short: 'Un juego arcade de un solo toque. Suelta en el momento justo, encadena aterrizajes perfectos y entra en FEVER.',
        tagline: 'Tu punto gira alrededor de un anillo. Toca para soltarlo, vuela al siguiente anillo y mantén viva la racha.',
        how: [['Toca para soltar', 'Suelta el anillo en el momento justo.'],
              ['Aterrizaje perfecto', 'Da en el centro para subir tu combo.'],
              ['Entra en FEVER', 'Encadena 5 perfectos y toda la pantalla se ilumina.'],
              ['Desbloquea mundos', 'Gana monedas y XP para nuevos colores, skins y mundos.']]
      },
      'pt-BR': {
        genre: 'Arcade · Um toque · Grátis',
        hook: 'Um toque. Uma órbita. Pouse no próximo anel e veja até onde você vai.',
        short: 'Um jogo arcade de um toque só. Solte na hora certa, encadeie pousos perfeitos e entre em FEVER.',
        tagline: 'Seu ponto gira em volta de um anel. Toque para soltar, voe até o próximo anel e mantenha a sequência viva.',
        how: [['Toque para soltar', 'Solte o anel no momento certo.'],
              ['Pouso perfeito', 'Acerte o centro para aumentar o combo.'],
              ['Entre em FEVER', 'Faça 5 perfeitos seguidos e a tela inteira se acende.'],
              ['Desbloqueie mundos', 'Ganhe moedas e XP para novas cores, skins e mundos.']]
      },
      id: {
        genre: 'Arcade · Satu ketukan · Gratis',
        hook: 'Satu ketukan. Satu orbit. Mendarat di cincin berikutnya dan lihat seberapa jauh kamu bisa.',
        short: 'Game arcade satu ketukan. Lepas di waktu yang pas, rangkai pendaratan sempurna, masuk mode FEVER.',
        tagline: 'Titikmu berputar mengelilingi cincin. Ketuk untuk melepas, terbang ke cincin berikutnya, dan jaga rantainya tetap hidup.',
        how: [['Ketuk untuk melepas', 'Lepaskan cincin di saat yang tepat.'],
              ['Mendarat sempurna', 'Kenai bagian tengah untuk menambah combo.'],
              ['Masuk FEVER', 'Rangkai 5 perfect dan seluruh layar menyala.'],
              ['Buka dunia baru', 'Kumpulkan koin dan XP untuk warna, skin, dan dunia baru.']]
      },
      fil: {
        genre: 'Arcade · Isang tap · Libre',
        hook: 'Isang tap. Isang orbit. Lumapag sa susunod na ring at tingnan kung gaano ka kalayo.',
        short: 'Arcade game na isang tap lang. Bumitaw sa tamang tiyempo, sunud-sunurin ang perfect landing, at umabot sa FEVER.',
        tagline: 'Umiikot ang tuldok mo sa isang ring. I-tap para bumitaw, lumipad papunta sa susunod na ring, at panatilihing buhay ang chain.',
        how: [['I-tap para bumitaw', 'Bitawan ang ring sa tamang sandali.'],
              ['Perfect landing', 'Tamaan ang gitna para lumaki ang combo mo.'],
              ['Umabot sa FEVER', 'Makakuha ng 5 perfect nang sunod-sunod at liliwanag ang buong screen.'],
              ['Mag-unlock ng worlds', 'Mag-ipon ng coins at XP para sa bagong kulay, skin at world.']]
      }
    }
  },
  {
    id: 'solar-surfer',
    status: 'soon',
    theme: { bg: 'linear-gradient(165deg, #1c0f3a, #4a1f7a 50%, #e8641a)', a1: '#ffd27a', a2: '#ff8a2a', edge: '#b4500c', btnInk: '#3a1400', hot: '#ff6a1a', font: 'Lilita One' },
    cover: '/assets/img/world/vox-ignis.webp',
    text: {
      en:      { name: 'Solar Surfer', short: 'Ride the solar winds across the stars.' },
      es:      { short: 'Surfea los vientos solares entre las estrellas.' },
      'pt-BR': { short: 'Surfe os ventos solares entre as estrelas.' },
      id:      { short: 'Berselancar di angin matahari melintasi bintang-bintang.' },
      fil:     { short: 'Mag-surf sa solar wind sa gitna ng mga bituin.' }
    }
  },
  {
    id: 'monster-fusion-tycoon',
    status: 'live',
    featured: true,
    playUrl: MFT_URL,
    privacy: '/privacy/monster-fusion-tycoon.html',
    theme: { bg: 'linear-gradient(160deg, #1fd39a, #14a89a 45%, #3a1f9e)', a1: '#ffe86b', a2: '#ffb01f', edge: '#c98a00', btnInk: '#4a2200', hot: '#ff4fa0', font: 'Lilita One' },
    cover: '/assets/img/covers/monster-fusion-tycoon.webp',
    art: '/assets/img/mft-trio.webp',
    text: {
      en:      { name: 'Monster Fusion Tycoon', short: 'Fuse monsters and grow your empire.', hook: 'Fuse monsters, fill your habitats and build a creature empire.' },
      es:      { short: 'Fusiona monstruos y haz crecer tu imperio.', hook: 'Fusiona monstruos, llena tus hábitats y construye un imperio de criaturas.' },
      'pt-BR': { short: 'Funda monstros e faça seu império crescer.', hook: 'Funda monstros, encha seus habitats e construa um império de criaturas.' },
      id:      { short: 'Gabungkan monster dan bangun kerajaanmu.', hook: 'Gabungkan monster, isi habitatmu, dan bangun kerajaan makhluk.' },
      fil:     { short: 'Pagsamahin ang mga halimaw at palaguin ang imperyo mo.', hook: 'Pagsamahin ang mga halimaw, punuin ang mga habitat mo at bumuo ng imperyo ng nilalang.' }
    }
  },
  {
    id: 'stop-the-spuds',
    status: 'soon',
    cover: '/assets/img/covers/stop-the-spuds.webp',
    theme: { bg: 'linear-gradient(165deg, #1f4d1a, #3f7a22 50%, #d9a23a)', a1: '#ffe86b', a2: '#ffb01f', edge: '#c98a00', btnInk: '#4a2200', hot: '#e8641a', font: 'Lilita One' },
    text: {
      en:      { name: 'Stop the Spuds', genre: 'Tower defence · Satire', short: 'Three Aussie blokes defend Straya from an invasion of glue-eating bureaucrat potatoes.' },
      es:      { genre: 'Defensa de torres · Sátira', short: 'Tres tipos australianos defienden Straya de una invasión de patatas burócratas que comen pegamento.' },
      'pt-BR': { genre: 'Tower defense · Sátira', short: 'Três caras australianos defendem Straya de uma invasão de batatas burocratas que comem cola.' },
      id:      { genre: 'Tower defense · Satire', short: 'Tiga pria Aussie mempertahankan Straya dari serbuan kentang birokrat pemakan lem.' },
      fil:     { genre: 'Tower defense · Satire', short: 'Tatlong Aussie na lalaki ang nagtatanggol sa Straya laban sa pagsalakay ng mga burukratang patatas na kumakain ng glue.' }
    }
  },
  {
    id: 'cyber-dolls',
    status: 'soon',
    cover: '/assets/img/covers/cyber-dolls.webp',
    theme: { bg: 'linear-gradient(165deg, #12061f, #4a0f4f 50%, #ff2d6f)', a1: '#ff6fa8', a2: '#ff2d6f', edge: '#a3123f', btnInk: '#2a0010', hot: '#ff2d6f', font: 'Lilita One' },
    text: {
      en:      { name: 'Cyber Dolls', genre: 'Top-down shooter · Mature', short: 'A fast, bloody top-down shooter against monsters and aliens. For mature players.' },
      es:      { genre: 'Shooter cenital · Adultos', short: 'Un shooter cenital rápido y sangriento contra monstruos y alienígenas. Para jugadores adultos.' },
      'pt-BR': { genre: 'Tiro top-down · Adulto', short: 'Um jogo de tiro top-down rápido e sangrento contra monstros e alienígenas. Para jogadores adultos.' },
      id:      { genre: 'Shooter top-down · Dewasa', short: 'Shooter top-down yang cepat dan berdarah melawan monster dan alien. Untuk pemain dewasa.' },
      fil:     { genre: 'Top-down shooter · Mature', short: 'Mabilis at madugong top-down shooter laban sa mga halimaw at alien. Para sa mga mature na manlalaro.' }
    }
  },
  {
    id: 'cinderwrought',
    status: 'future',
    text: {
      en:      { name: 'Cinderwrought', genre: 'Action · Dieselpunk', short: 'A dieselpunk action game about two royal siblings and the volatile power that drives their empire.' },
      es:      { genre: 'Acción · Dieselpunk', short: 'Un juego de acción dieselpunk sobre dos hermanos de la realeza y el poder inestable que mueve su imperio.' },
      'pt-BR': { genre: 'Ação · Dieselpunk', short: 'Um jogo de ação dieselpunk sobre dois irmãos da realeza e o poder instável que move o império deles.' },
      id:      { genre: 'Aksi · Dieselpunk', short: 'Game aksi dieselpunk tentang dua saudara bangsawan dan kekuatan tak stabil yang menggerakkan kekaisaran mereka.' },
      fil:     { genre: 'Aksyon · Dieselpunk', short: 'Isang dieselpunk na action game tungkol sa dalawang magkapatid na maharlika at sa pabagu-bagong kapangyarihang nagpapatakbo sa kanilang imperyo.' }
    }
  }
];

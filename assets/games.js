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
 *   cover     16:10 card art.
 *   wide      2:1 card art for /links/ and More games: nothing important along the bottom, where the lettering goes.
 *             wideAlt: which ETS_ALTS line describes it, when it isn't the first
 *   logo      optional: the game's own lettering, assets/img/logos/<id>-stacked.webp (game page) and <id>-line.webp
 *             (cards, /links/), with each file's [width, height]. Without it the name shows in the studio font.
 *   video     optional 16:9 gameplay .mp4 for the game page (muted, loops).   poster: its 16:9 still
 *   shots     16:9 action stills for the game page (optional)
 *   theme     the game's own look on its card, banner and page (the studio look stays around it):
 *             bg (CSS background), a1/a2 (button gradient), edge (button shadow), btnInk (button text),
 *             hot (badge colour), glow (light behind the video), font (display font name; must be loaded in site.css)
 *   privacy   optional: the game's own privacy policy page, linked from its game page
 *   text      per language: name, genre, hook, short, tagline, how: [[title, line], ...]
 */

/* Monster Fusion Tycoon's Play address (its own site since the Dec 2026 move). */
var MFT_URL = 'https://monsterfusion.ebontidestudios.com/';

window.ETS_GAMES = [
  {
    id: 'orbit-rush',
    status: 'live',
    playUrl: 'https://ets-orbit-rush.netlify.app/',
    theme: { glow: '#8a4bff', bg: 'linear-gradient(170deg, #2f6bff, #6a3df5 48%, #b04bf0 78%, #ff4fa0)', a1: '#ffe86b', a2: '#ffb01f', edge: '#d98a00', btnInk: '#5a2a00', hot: '#ff4fa0', font: 'Montserrat Black Italic' },
    logo: { stacked: [900, 534], line: [700, 124] },
    cover: '/assets/img/covers/orbit-rush.webp',
    wide: '/assets/img/covers/orbit-rush-wide.webp',
    video: '/media/games/orbit-rush.mp4',
    poster: '/assets/img/shots/orbit-rush-1.webp',
    shots: [2, 3, 4, 5].map(function (n) { return '/assets/img/shots/orbit-rush-' + n + '.webp'; }),
    text: {
      en: {
        name: "Orbit Rush",
        genre: "Arcade · One tap · Free",
        hook: "One tap. Let go, land on the next planet and see how far out you can get.",
        short: "A one-tap arcade game: circle a planet, let go at the right moment and land on the next one. Chain perfect landings to set off RUSH.",
        tagline: "You’re circling a planet. Tap to let go, land on the next one, and keep going. Chain your perfects and RUSH takes over: every landing locks on, the points double, and the sky starts to change.",
        how: [["Tap to let go", "You fly in a straight line, so timing is everything."],
              ["Land it perfect", "Hit the middle of the ring to build your combo."],
              ["Set off RUSH", "Fill the bar and every tap lands for double points."],
              ["Go further out", "Reach the Asteroid Belt and the zones beyond it."]]
      },
      es: {
        genre: "Arcade · Un toque · Gratis",
        hook: "Un toque. Suelta, aterriza en el siguiente planeta y descubre hasta dónde llegas.",
        short: "Un juego arcade de un toque: gira alrededor de un planeta, suelta en el momento justo y aterriza en el siguiente. Encadena aterrizajes perfectos para activar RUSH.",
        tagline: "Giras alrededor de un planeta. Toca para soltarte, aterriza en el siguiente y sigue. Encadena perfectos y RUSH toma el control: cada aterrizaje es seguro, los puntos se duplican y el cielo empieza a cambiar.",
        how: [["Toca para soltarte", "Vuelas en línea recta: todo depende del momento."],
              ["Aterrizaje perfecto", "Da en el centro del anillo para subir tu combo."],
              ["Activa RUSH", "Llena la barra y cada toque aterriza por el doble de puntos."],
              ["Llega más lejos", "Alcanza el Cinturón de Asteroides y las zonas que siguen."]]
      },
      'pt-BR': {
        genre: "Arcade · Um toque · Grátis",
        hook: "Um toque. Solte, pouse no próximo planeta e veja até onde você vai.",
        short: "Um jogo arcade de um toque: gire em volta de um planeta, solte na hora certa e pouse no próximo. Encadeie pousos perfeitos para ativar o RUSH.",
        tagline: "Você gira em volta de um planeta. Toque para soltar, pouse no próximo e continue. Encadeie perfeitos e o RUSH assume: todo pouso é certeiro, os pontos dobram e o céu começa a mudar.",
        how: [["Toque para soltar", "Você voa em linha reta: o tempo certo é tudo."],
              ["Pouso perfeito", "Acerte o meio do anel para aumentar o combo."],
              ["Ative o RUSH", "Encha a barra e cada toque pousa valendo o dobro."],
              ["Vá mais longe", "Chegue ao Cinturão de Asteroides e às zonas além dele."]]
      },
      id: {
        genre: "Arcade · Satu ketukan · Gratis",
        hook: "Satu ketukan. Lepas, mendarat di planet berikutnya, dan lihat seberapa jauh kamu bisa.",
        short: "Game arcade satu ketukan: kelilingi planet, lepas di saat yang tepat, dan mendarat di planet berikutnya. Rangkai pendaratan sempurna untuk memicu RUSH.",
        tagline: "Kamu mengelilingi sebuah planet. Ketuk untuk lepas, mendarat di planet berikutnya, dan terus melaju. Rangkai perfect dan RUSH mengambil alih: setiap pendaratan pasti kena, poin berlipat dua, dan langit mulai berubah.",
        how: [["Ketuk untuk lepas", "Kamu terbang lurus, jadi waktunya harus pas."],
              ["Mendarat sempurna", "Kenai tengah cincin untuk menambah combo."],
              ["Picu RUSH", "Isi bilahnya dan setiap ketukan mendarat dengan poin ganda."],
              ["Melaju lebih jauh", "Capai Sabuk Asteroid dan zona-zona sesudahnya."]]
      },
      fil: {
        genre: "Arcade · Isang tap · Libre",
        hook: "Isang tap. Bumitaw, lumapag sa susunod na planeta at tingnan kung gaano ka kalayo.",
        short: "Arcade game na isang tap lang: umikot sa planeta, bumitaw sa tamang tiyempo at lumapag sa susunod. Sunud-sunurin ang perfect landing para ma-trigger ang RUSH.",
        tagline: "Umiikot ka sa isang planeta. I-tap para bumitaw, lumapag sa susunod, at tuloy lang. Pagsunud-sunurin ang perfect at sasalo ang RUSH: tiyak ang bawat landing, doble ang puntos, at nagsisimulang magbago ang langit.",
        how: [["I-tap para bumitaw", "Diretso ang lipad mo, kaya tiyempo ang lahat."],
              ["Perfect landing", "Tamaan ang gitna ng ring para lumaki ang combo."],
              ["I-trigger ang RUSH", "Punuin ang bar at doble ang puntos ng bawat tap."],
              ["Lumayo pa", "Abutin ang Asteroid Belt at ang mga zone sa kabila nito."]]
      }
    }
  },
  {
    id: 'solar-surfer',
    status: 'live',
    playUrl: '/play/solar-surfer/',
    theme: { glow: '#ff8a2a', bg: 'linear-gradient(165deg, #1c0f3a, #4a1f7a 50%, #e8641a)', a1: '#ffd27a', a2: '#ff8a2a', edge: '#b4500c', btnInk: '#3a1400', hot: '#ff6a1a', font: 'Berkshire Swash' },
    logo: { stacked: [900, 477], line: [700, 190] },
    cover: '/assets/img/covers/solar-surfer.webp',
    wide: '/assets/img/covers/solar-surfer-wide.webp',
    video: '/media/games/solar-surfer.mp4',
    poster: '/assets/img/shots/solar-surfer-1.webp',
    shots: [2, 3, 4, 5].map(function (n) { return '/assets/img/shots/solar-surfer-' + n + '.webp'; }),
    text: {
      en:      { name: 'Solar Surfer', genre: 'Endless runner · 3D · Free', short: 'An endless runner: surf the solar winds across the stars, dodge what comes at you and see how far you can go.',
                 hook: 'Ride the solar winds of the Ebon Tide and see how far you can go.',
                 tagline: 'Switch lanes, jump and boost through the stars. Keep your solar charge up and collect Marks for new crew and vessels.',
                 how: [['Switch lanes', 'Arrow keys or A/D on a keyboard; swipe on a phone.'],
                       ['Jump and boost', 'Space to jump; hold Boost to go faster.'],
                       ['Keep your charge', 'Your sail runs on solar charge. Don\'t let it run out.'],
                       ['Build your crew', 'Spend Marks on new riders and vessels.']] },
      es:      { genre: 'Corredor infinito · 3D · Gratis', short: 'Un corredor infinito: surfea los vientos solares entre las estrellas, esquiva lo que venga y descubre hasta dónde llegas.',
                 hook: 'Surfea los vientos solares de la Ebon Tide y descubre hasta dónde llegas.',
                 tagline: 'Cambia de carril, salta y acelera entre las estrellas. Mantén tu carga solar y reúne Marks para nueva tripulación y naves.',
                 how: [['Cambia de carril', 'Flechas o A/D en el teclado; desliza en el móvil.'],
                       ['Salta y acelera', 'Espacio para saltar; mantén Boost para ir más rápido.'],
                       ['Cuida tu carga', 'Tu vela funciona con carga solar. No dejes que se agote.'],
                       ['Arma tu tripulación', 'Gasta Marks en nuevos tripulantes y naves.']] },
      'pt-BR': { genre: 'Corrida infinita · 3D · Grátis', short: 'Um jogo de corrida infinita: surfe os ventos solares entre as estrelas, desvie do que vier e veja até onde você vai.',
                 hook: 'Surfe os ventos solares da Ebon Tide e veja até onde você vai.',
                 tagline: 'Troque de faixa, pule e acelere entre as estrelas. Mantenha sua carga solar e junte Marks para nova tripulação e naves.',
                 how: [['Troque de faixa', 'Setas ou A/D no teclado; deslize no celular.'],
                       ['Pule e acelere', 'Espaço para pular; segure Boost para ir mais rápido.'],
                       ['Cuide da carga', 'Sua vela funciona com carga solar. Não deixe acabar.'],
                       ['Monte sua tripulação', 'Gaste Marks em novos tripulantes e naves.']] },
      id:      { genre: 'Endless runner · 3D · Gratis', short: 'Game endless runner: berselancar di angin matahari melintasi bintang-bintang, hindari rintangan, dan lihat seberapa jauh kamu bisa.',
                 hook: 'Arungi angin matahari Ebon Tide dan lihat seberapa jauh kamu bisa.',
                 tagline: 'Pindah jalur, lompat, dan melesat di antara bintang. Jaga daya mataharimu dan kumpulkan Marks untuk kru dan kapal baru.',
                 how: [['Pindah jalur', 'Tombol panah atau A/D di keyboard; geser di ponsel.'],
                       ['Lompat dan melesat', 'Spasi untuk melompat; tahan Boost untuk lebih cepat.'],
                       ['Jaga dayamu', 'Layarmu berjalan dengan daya matahari. Jangan sampai habis.'],
                       ['Bangun krumu', 'Belanjakan Marks untuk kru dan kapal baru.']] },
      fil:     { genre: 'Endless runner · 3D · Libre', short: 'Isang endless runner: mag-surf sa solar wind sa gitna ng mga bituin, iwasan ang mga sagabal at tingnan kung gaano ka kalayo.',
                 hook: 'Sakyan ang solar wind ng Ebon Tide at tingnan kung gaano ka kalayo.',
                 tagline: 'Lumipat ng lane, tumalon at bumilis sa gitna ng mga bituin. Panatilihin ang solar charge mo at mag-ipon ng Marks para sa bagong crew at sasakyan.',
                 how: [['Lumipat ng lane', 'Arrow keys o A/D sa keyboard; mag-swipe sa phone.'],
                       ['Tumalon at bumilis', 'Space para tumalon; pindutin nang matagal ang Boost para bumilis.'],
                       ['Bantayan ang charge', 'Tumatakbo sa solar charge ang layag mo. Huwag itong hayaang maubos.'],
                       ['Buuin ang crew', 'Gamitin ang Marks sa bagong riders at sasakyan.']] }
    }
  },
  {
    id: 'monster-fusion-tycoon',
    status: 'live',
    featured: true,
    playUrl: MFT_URL,
    privacy: '/privacy/monster-fusion-tycoon.html',
    theme: { glow: '#1fd39a', bg: 'linear-gradient(160deg, #1fd39a, #14a89a 45%, #3a1f9e)', a1: '#ffe86b', a2: '#ffb01f', edge: '#c98a00', btnInk: '#4a2200', hot: '#ff4fa0', font: 'Fraunces' },
    logo: { stacked: [900, 242], line: [700, 80] },
    cover: '/assets/img/covers/monster-fusion-card.webp',
    wide: '/assets/img/covers/monster-fusion-wide.webp', wideAlt: 1,
    video: '/media/games/monster-fusion-tycoon.mp4',
    poster: '/assets/img/shots/monster-fusion-tycoon-1.webp',
    shots: [2, 3, 4, 5].map(function (n) { return '/assets/img/shots/monster-fusion-tycoon-' + n + '.webp'; }),
    text: {
      en:      {
        name: "Monster Fusion Tycoon",
        genre: "Monster collecting · Idle tycoon · Free",
        hook: "Fuse monsters, fill your islands and find out what hatches.",
        short: "A monster-collecting idle tycoon: hatch creatures, fuse them into new species, and give them islands where they earn coins for you.",
        tagline: "Put two monsters in the Fusion Chamber and see what comes out. There are 375 species to find, five islands to build, and rivals waiting in the Ring.",
        how: [["Fuse two monsters", "The child takes after both parents, and sometimes surprises you."],
              ["Build your islands", "Your monsters earn coins there, even while you’re away."],
              ["Fight in the Ring", "Beat rivals to earn rewards and level up your team."],
              ["Fill the Bestiary", "375 species. Raise them from baby to teen."]]
      },
      es:      {
        genre: "Colección de monstruos · Magnate idle · Gratis",
        hook: "Fusiona monstruos, llena tus islas y descubre qué sale del huevo.",
        short: "Un juego idle de magnate y colección de monstruos: incuba criaturas, fusiónalas en nuevas especies y dales islas donde ganan monedas por ti.",
        tagline: "Pon dos monstruos en la Cámara de Fusión y mira qué sale. Hay 375 especies por descubrir, cinco islas por construir y rivales esperándote en el Ring.",
        how: [["Fusiona dos monstruos", "La cría se parece a ambos padres, y a veces te sorprende."],
              ["Construye tus islas", "Tus monstruos ganan monedas allí, incluso cuando no estás."],
              ["Pelea en el Ring", "Vence a tus rivales para ganar premios y subir de nivel a tu equipo."],
              ["Completa el Bestiario", "375 especies. Críalas de bebé a adolescente."]]
      },
      'pt-BR': {
        genre: "Coleção de monstros · Magnata idle · Grátis",
        hook: "Funda monstros, encha suas ilhas e descubra o que vai nascer.",
        short: "Um jogo idle de magnata e coleção de monstros: choque criaturas, funda-as em novas espécies e dê a elas ilhas onde ganham moedas para você.",
        tagline: "Coloque dois monstros na Câmara de Fusão e veja o que sai. São 375 espécies para encontrar, cinco ilhas para construir e rivais esperando no Ringue.",
        how: [["Funda dois monstros", "O filhote puxa aos dois pais, e às vezes surpreende."],
              ["Construa suas ilhas", "Seus monstros ganham moedas lá, mesmo com você fora."],
              ["Lute no Ringue", "Vença rivais para ganhar prêmios e subir o nível do time."],
              ["Complete o Bestiário", "375 espécies. Crie-as de bebê a adolescente."]]
      },
      id:      {
        genre: "Koleksi monster · Idle tycoon · Gratis",
        hook: "Gabungkan monster, isi pulaumu, dan lihat apa yang menetas.",
        short: "Game idle tycoon koleksi monster: tetaskan makhluk, gabungkan jadi spesies baru, dan beri mereka pulau tempat mereka menghasilkan koin untukmu.",
        tagline: "Masukkan dua monster ke Ruang Fusi dan lihat hasilnya. Ada 375 spesies untuk ditemukan, lima pulau untuk dibangun, dan para rival menunggu di Ring.",
        how: [["Gabungkan dua monster", "Anaknya mirip kedua induknya, dan kadang mengejutkan."],
              ["Bangun pulaumu", "Monstermu menghasilkan koin di sana, bahkan saat kamu pergi."],
              ["Bertarung di Ring", "Kalahkan rival untuk hadiah dan naikkan level timmu."],
              ["Lengkapi Bestiary", "375 spesies. Besarkan dari bayi hingga remaja."]]
      },
      fil:     {
        genre: "Pangongolekta ng halimaw · Idle tycoon · Libre",
        hook: "Pagsamahin ang mga halimaw, punuin ang mga isla mo at tingnan kung ano ang mapipisa.",
        short: "Isang idle tycoon na pangongolekta ng halimaw: magpisa ng mga nilalang, pagsamahin sila para maging bagong species, at bigyan sila ng mga isla kung saan kumikita sila ng coins para sa iyo.",
        tagline: "Maglagay ng dalawang halimaw sa Fusion Chamber at tingnan kung ano ang lalabas. May 375 species na matutuklasan, limang isla na itatayo, at mga kalabang naghihintay sa Ring.",
        how: [["Pagsamahin ang dalawa", "Mana sa dalawang magulang ang anak, at minsan ay nakakagulat."],
              ["Itayo ang mga isla mo", "Kumikita roon ang mga halimaw mo, kahit wala ka."],
              ["Lumaban sa Ring", "Talunin ang mga kalaban para sa reward at pag-level up ng team."],
              ["Punuin ang Bestiary", "375 species. Palakihin mula baby hanggang teen."]]
      }
    }
  },
  {
    id: 'stop-the-spuds',
    status: 'live',
    playUrl: '/play/stop-the-spuds/',
    theme: { glow: '#8fbf3a', bg: 'linear-gradient(165deg, #1f4d1a, #3f7a22 50%, #d9a23a)', a1: '#ffe86b', a2: '#ffb01f', edge: '#c98a00', btnInk: '#4a2200', hot: '#e8641a', font: 'Lilita One' },
    logo: { stacked: [900, 530], line: [700, 155] },
    cover: '/assets/img/covers/stop-the-spuds-2.webp',
    wide: '/assets/img/covers/stop-the-spuds-wide.webp',
    poster: '/assets/img/shots/stop-the-spuds-1.webp',
    shots: [2, 3, 4, 5].map(function (n) { return '/assets/img/shots/stop-the-spuds-' + n + '.webp'; }),
    text: {
      en:      { name: 'Stop the Spuds', genre: 'Tower defence · Aussie satire · Free', short: 'An Aussie tower defence game: hold the backyard against an army of potatoes in suits, armed with a barbie, a chip fryer and a Hills Hoist.',
                 hook: 'Potatoes in suits are coming for the backyard. Fire up the barbie.',
                 tagline: 'Head office has sent the potatoes. They have forms, a bus and a petrol claim each. You have Dave, Bruce, Wazza and a hot barbie. Hold the line across 21 maps. No ads, nothing to buy.',
                 how: [['Build on the plus signs', 'The barbie cooks crowds, the chip fryer reaches a long way and the Hills Hoist shoves them back.'],
                       ['Put Dave to work', 'Towers inside his ring fire faster. He would like a smoko eventually.'],
                       ['Keep them off the lawn', 'Every spud that gets through costs you lives. You start with 20.'],
                       ['Handle the emergency', 'A new national emergency every day. Not one of them is an emergency.']] },
      es:      { genre: 'Defensa de torres · Sátira australiana · Gratis', short: 'Un juego australiano de defensa de torres: protege el patio de un ejército de patatas con traje usando una barbacoa, una freidora y un tendedero giratorio.',
                 hook: 'Unas patatas con traje vienen a por el patio. Enciende la barbacoa.',
                 tagline: 'La oficina central ha enviado a las patatas. Traen formularios, un autobús y un recibo de gasolina cada una. Tú tienes a Dave, Bruce, Wazza y una barbacoa bien caliente. Resiste en 21 mapas. Sin anuncios y sin compras.',
                 how: [['Construye en los signos más', 'La barbacoa cocina multitudes, la freidora llega lejos y el tendedero los empuja hacia atrás.'],
                       ['Pon a Dave a trabajar', 'Las torres dentro de su círculo disparan más rápido. Tarde o temprano querrá un descanso.'],
                       ['Que no pisen el césped', 'Cada patata que pasa te cuesta vidas. Empiezas con 20.'],
                       ['Atiende la emergencia', 'Cada día hay una nueva emergencia nacional. Ninguna lo es.']] },
      'pt-BR': { genre: 'Tower defense · Sátira australiana · Grátis', short: 'Um tower defense australiano: defenda o quintal de um exército de batatas de terno com uma churrasqueira, uma fritadeira e um varal giratório.',
                 hook: 'Batatas de terno estão vindo atrás do quintal. Acenda a churrasqueira.',
                 tagline: 'A matriz mandou as batatas. Elas têm formulários, um ônibus e um recibo de gasolina cada uma. Você tem Dave, Bruce, Wazza e uma churrasqueira quente. Resista em 21 mapas. Sem anúncios e sem compras.',
                 how: [['Construa nos sinais de mais', 'A churrasqueira cozinha multidões, a fritadeira alcança longe e o varal empurra todo mundo para trás.'],
                       ['Ponha o Dave para trabalhar', 'As torres dentro do círculo dele atiram mais rápido. Uma hora ele vai querer uma pausa.'],
                       ['Fora do gramado', 'Cada batata que passa custa vidas. Você começa com 20.'],
                       ['Resolva a emergência', 'Todo dia há uma nova emergência nacional. Nenhuma delas é.']] },
      id:      { genre: 'Tower defense · Satire Australia · Gratis', short: 'Game tower defense Australia: pertahankan halaman belakang dari pasukan kentang berjas dengan panggangan, penggoreng kentang, dan jemuran putar.',
                 hook: 'Kentang berjas mengincar halaman belakang. Nyalakan panggangan.',
                 tagline: 'Kantor pusat mengirim para kentang. Mereka membawa formulir, sebuah bus, dan masing-masing satu klaim bensin. Kamu punya Dave, Bruce, Wazza, dan panggangan panas. Bertahanlah di 21 peta. Tanpa iklan, tanpa pembelian.',
                 how: [['Bangun di tanda plus', 'Panggangan memasak kerumunan, penggoreng menjangkau jauh, dan jemuran mendorong mereka mundur.'],
                       ['Suruh Dave bekerja', 'Menara di dalam lingkarannya menembak lebih cepat. Nanti dia juga minta istirahat.'],
                       ['Jauhkan dari rumput', 'Setiap kentang yang lolos mengurangi nyawamu. Kamu mulai dengan 20.'],
                       ['Tangani keadaan darurat', 'Setiap hari ada darurat nasional baru. Tidak satu pun benar-benar darurat.']] },
      fil:     { genre: 'Tower defense · Satirang Aussie · Libre', short: 'Isang Aussie tower defense: ipagtanggol ang bakuran mula sa hukbo ng mga patatas na naka-suit gamit ang ihawan, chip fryer at umiikot na sampayan.',
                 hook: 'Paparating sa bakuran ang mga patatas na naka-suit. Sindihan ang ihawan.',
                 tagline: 'Pinadala ng head office ang mga patatas. May dala silang mga form, isang bus at tig-iisang claim sa gasolina. Ikaw naman, may Dave, Bruce, Wazza at mainit na ihawan. Ipagtanggol ang 21 mapa. Walang ads, walang bibilhin.',
                 how: [['Magtayo sa mga plus', 'Niluluto ng ihawan ang maramihan, malayo ang abot ng chip fryer at itinutulak sila pabalik ng sampayan.'],
                       ['Pagtrabahuhin si Dave', 'Mas mabilis bumaril ang mga tore sa loob ng bilog niya. Hihingi rin siya ng pahinga.'],
                       ['Huwag papasukin sa damuhan', 'Bawat patatas na makalusot ay bawas sa buhay mo. 20 ang simula.'],
                       ['Ayusin ang emergency', 'May bagong national emergency araw-araw. Wala ni isa ang totoong emergency.']] }
    }
  },
  {
    id: 'cyber-dolls',
    status: 'soon',
    cover: '/assets/img/covers/cyber-dolls-anya.webp',
    poster: '/assets/img/covers/cyber-dolls-anya-2.webp',
    theme: { glow: '#ff2d6f', bg: 'linear-gradient(165deg, #12061f, #4a0f4f 50%, #ff2d6f)', a1: '#ff6fa8', a2: '#ff2d6f', edge: '#a3123f', btnInk: '#2a0010', hot: '#ff2d6f', font: 'Lilita One' },
    text: {
      en:      { name: 'Cyber Dolls', genre: 'Third-person shooter · Mature', short: 'A third-person shooter for mature players. Drop in from orbit, choose how you land, and fight monsters and aliens up close.' },
      es:      { genre: 'Shooter en tercera persona · Adultos', short: 'Un shooter en tercera persona para jugadores adultos. Lánzate desde la órbita, elige cómo aterrizas y lucha cuerpo a cuerpo contra monstruos y alienígenas.' },
      'pt-BR': { genre: 'Tiro em terceira pessoa · Adulto', short: 'Um jogo de tiro em terceira pessoa para jogadores adultos. Salte da órbita, escolha como pousar e enfrente monstros e alienígenas de perto.' },
      id:      { genre: 'Shooter orang ketiga · Dewasa', short: 'Shooter orang ketiga untuk pemain dewasa. Terjun dari orbit, pilih caramu mendarat, dan lawan monster serta alien dari dekat.' },
      fil:     { genre: 'Third-person shooter · Mature', short: 'Isang third-person shooter para sa mga mature na manlalaro. Bumagsak mula sa orbit, piliin kung paano ka lalapag, at labanan nang malapitan ang mga halimaw at alien.' }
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

/* What each picture shows, for people who can't see it: [cover, poster, still 2, still 3, still 4, still 5].
 * Change these whenever the pictures change. A missing language shows English. Read with ETS_ALT(game, number). */
window.ETS_ALTS = {
  'orbit-rush': {
    en: ['A ball trails light as it flies from a big ringed red planet to a smaller green one', 'A ball in flight between two ringed planets, trailing light', 'RUSH: a planet bursts with gold light after a perfect landing', 'Two golden planets in front of a green and violet nebula', 'A landing in the Asteroid Belt, with a ringed gas giant behind', 'Two cherry blossom planets in a pink and violet sky'],
    es: ['Una bola deja una estela de luz al volar de un gran planeta rojo con anillos a otro verde más pequeño', 'Una bola en vuelo entre dos planetas con anillos, dejando una estela de luz', 'RUSH: un planeta estalla en luz dorada tras un aterrizaje perfecto', 'Dos planetas dorados ante una nebulosa verde y violeta', 'Un aterrizaje en el Cinturón de Asteroides, con un gigante gaseoso con anillos detrás', 'Dos planetas de flor de cerezo en un cielo rosa y violeta'],
    'pt-BR': ['Uma bola deixa um rastro de luz ao voar de um grande planeta vermelho com anéis para um verde menor', 'Uma bola voando entre dois planetas com anéis, deixando um rastro de luz', 'RUSH: um planeta explode em luz dourada depois de um pouso perfeito', 'Dois planetas dourados diante de uma nebulosa verde e violeta', 'Um pouso no Cinturão de Asteroides, com um gigante gasoso com anéis ao fundo', 'Dois planetas de flor de cerejeira em um céu rosa e violeta'],
    id: ['Bola meninggalkan jejak cahaya saat terbang dari planet merah besar bercincin ke planet hijau yang lebih kecil', 'Bola melayang di antara dua planet bercincin dengan jejak cahaya', 'RUSH: planet memancarkan cahaya emas setelah pendaratan sempurna', 'Dua planet emas di depan nebula hijau dan ungu', 'Pendaratan di Sabuk Asteroid dengan planet gas bercincin di belakang', 'Dua planet bunga sakura di langit merah muda dan ungu'],
    fil: ['Bolang may bakas ng liwanag na lumilipad mula sa malaking pulang planeta patungo sa mas maliit na berdeng planeta', 'Bolang lumilipad sa pagitan ng dalawang planetang may singsing', 'RUSH: sumabog sa gintong liwanag ang planeta matapos ang perfect na paglapag', 'Dalawang gintong planeta sa harap ng berde at lilang nebula', 'Paglapag sa Asteroid Belt, may higanteng planetang may singsing sa likod', 'Dalawang cherry blossom na planeta sa rosas at lilang langit']
  },
  'solar-surfer': {
    en: ['A captain rides a solar-powered board under a golden sail, with the burning world Vox Ignis behind', 'Three captains ride side by side on glowing roads: William Kane, the Emissary and Jubari Quell', 'William Kane, a bearded captain in a wide blue hat and gold shoulder braid', 'Vol Kresh rides a golden road under a wide brown sail, coins curving ahead', 'The Emissary, a captain in purple with a gold crown, against a violet sky', 'Silas ThorneVeil, a captain with a high red collar, holding up a playing card'],
    es: ['Un capitán sobre una tabla solar bajo una vela dorada, con el mundo en llamas Vox Ignis detrás', 'Tres capitanes avanzan lado a lado por caminos luminosos: William Kane, the Emissary y Jubari Quell', 'William Kane, un capitán con barba, sombrero azul ancho y hombreras doradas', 'Vol Kresh recorre un camino dorado bajo una gran vela marrón, con una curva de monedas por delante', 'The Emissary, una capitana de morado con corona dorada, ante un cielo violeta', 'Silas ThorneVeil, un capitán de cuello rojo alto que muestra una carta'],
    'pt-BR': ['Um capitão em uma prancha solar sob uma vela dourada, com o mundo em chamas Vox Ignis ao fundo', 'Três capitães avançam lado a lado por estradas luminosas: William Kane, the Emissary e Jubari Quell', 'William Kane, um capitão de barba, chapéu azul largo e ombreiras douradas', 'Vol Kresh percorre uma estrada dourada sob uma grande vela marrom, com uma curva de moedas à frente', 'The Emissary, uma capitã de roxo com coroa dourada, diante de um céu violeta', 'Silas ThorneVeil, um capitão de gola vermelha alta, mostrando uma carta de baralho'],
    id: ['Seorang kapten menaiki papan bertenaga surya di bawah layar emas, dengan dunia terbakar Vox Ignis di belakang', 'Tiga kapten melaju berdampingan di jalan bercahaya: William Kane, the Emissary, dan Jubari Quell', 'William Kane, kapten berjanggut dengan topi biru lebar dan hiasan bahu emas', 'Vol Kresh melaju di jalan emas di bawah layar cokelat lebar, dengan deretan koin di depan', 'The Emissary, kapten berbaju ungu dengan mahkota emas, berlatar langit ungu', 'Silas ThorneVeil, kapten berkerah merah tinggi yang mengangkat selembar kartu'],
    fil: ['Isang kapitan sa solar na board sa ilalim ng gintong layag, nasa likod ang nagliliyab na mundong Vox Ignis', 'Tatlong kapitan na magkakatabi sa maliwanag na mga daan: William Kane, the Emissary at Jubari Quell', 'William Kane, kapitang may balbas, malapad na asul na sombrero at gintong palamuti sa balikat', 'Vol Kresh sa gintong daan sa ilalim ng malapad na kayumangging layag, may mga barya sa unahan', 'The Emissary, kapitang nakalila na may gintong korona, sa harap ng lilang langit', 'Silas ThorneVeil, kapitang may mataas na pulang kuwelyo, may hawak na baraha']
  },
  'monster-fusion-tycoon': {
    en: ['A smiling teal water monster with big fin ears on the Fusion Chamber floor, bubbles all around', 'A fire monster and an ice monster leap towards each other over the Fusion Chamber', 'Fire, ice and water monsters together on the Meadow island', 'The Fusion Chamber: a fire parent and an ice parent, ready to fuse', 'The Sparring Ring: a water monster faces a flower lion', 'The Sparring Ring: a fire bird faces a snowy bull'],
    es: ['Un monstruo de agua turquesa y sonriente, con grandes orejas de aleta, en la Cámara de Fusión, rodeado de burbujas', 'Un monstruo de fuego y otro de hielo saltan el uno hacia el otro en la Cámara de Fusión', 'Monstruos de fuego, hielo y agua juntos en la isla Pradera', 'La Cámara de Fusión: un padre de fuego y otro de hielo, listos para fusionarse', 'El Ring: un monstruo de agua frente a un león de flores', 'El Ring: un pájaro de fuego frente a un toro nevado'],
    'pt-BR': ['Um monstro de água azul-turquesa sorridente, com grandes orelhas de barbatana, na Câmara de Fusão, cercado de bolhas', 'Um monstro de fogo e um de gelo saltam um em direção ao outro na Câmara de Fusão', 'Monstros de fogo, gelo e água juntos na ilha da Campina', 'A Câmara de Fusão: um pai de fogo e um de gelo, prontos para se fundir', 'O Ringue: um monstro de água encara um leão de flores', 'O Ringue: um pássaro de fogo encara um touro nevado'],
    id: ['Monster air biru kehijauan yang tersenyum dengan telinga sirip besar di Ruang Fusi, dikelilingi gelembung', 'Monster api dan monster es melompat saling mendekat di Ruang Fusi', 'Monster api, es, dan air bersama di pulau Padang Rumput', 'Ruang Fusi: induk api dan induk es siap digabungkan', 'Ring: monster air melawan singa bunga', 'Ring: burung api melawan banteng salju'],
    fil: ['Nakangiting halimaw ng tubig na may malalaking palikpik na tainga sa Fusion Chamber, napapaligiran ng mga bula', 'Halimaw ng apoy at halimaw ng yelo na tumatalon palapit sa isa’t isa sa Fusion Chamber', 'Mga halimaw ng apoy, yelo at tubig na magkakasama sa isla ng Meadow', 'Fusion Chamber: magulang na apoy at magulang na yelo, handa nang pagsamahin', 'Ring: halimaw ng tubig laban sa leon ng mga bulaklak', 'Ring: ibong apoy laban sa torong niyebe']
  },
  'stop-the-spuds': {
    en: ['Dave in hi-vis flips a snag at the barbie while a potato boss waves a rubber stamp and a clerk runs with paperwork', 'Potatoes in suits march through the backyard past barbies, chip fryers and a Hills Hoist', 'The beach map: two boardwalks, a bus and a sandcastle', 'The showground map at dusk, with string lights and a Ferris wheel', 'The red dirt map, with an old petrol pump', 'The caravan park map at sunset, with a giant thong'],
    es: ['Dave, con chaleco reflectante, voltea una salchicha en la barbacoa mientras un jefe patata agita un sello y un oficinista corre con papeles', 'Patatas con traje marchan por el patio entre barbacoas, freidoras y un tendedero', 'El mapa de la playa: dos pasarelas, un autobús y un castillo de arena', 'El mapa de la feria al anochecer, con luces y una noria', 'El mapa de tierra roja, con un viejo surtidor de gasolina', 'El mapa del parque de caravanas al atardecer, con una chancla gigante'],
    'pt-BR': ['Dave, de colete refletivo, vira uma linguiça na churrasqueira enquanto um chefe batata agita um carimbo e um funcionário corre com papéis', 'Batatas de terno marcham pelo quintal entre churrasqueiras, fritadeiras e um varal', 'O mapa da praia: dois calçadões, um ônibus e um castelo de areia', 'O mapa da feira ao anoitecer, com luzes e uma roda-gigante', 'O mapa de terra vermelha, com uma velha bomba de gasolina', 'O mapa do parque de trailers ao pôr do sol, com um chinelo gigante'],
    id: ['Dave dengan rompi terang membalik sosis di panggangan, bos kentang mengacungkan stempel, dan pegawai kentang lari membawa berkas', 'Kentang berjas berbaris di halaman belakang melewati panggangan, penggoreng, dan jemuran putar', 'Peta pantai: dua jalan papan, bus, dan istana pasir', 'Peta pasar malam saat senja dengan lampu dan bianglala', 'Peta tanah merah dengan pompa bensin tua', 'Peta taman karavan saat matahari terbenam dengan sandal raksasa'],
    fil: ['Si Dave na naka-hi-vis, nagbabaligtad ng sausage sa ihawan habang may hawak na selyo ang boss na patatas at tumatakbo ang klerk na may mga papeles', 'Mga patatas na naka-suit na nagmamartsa sa bakuran, dumaraan sa mga ihawan, fryer at sampayan', 'Mapa ng dalampasigan: dalawang boardwalk, bus at kastilyong buhangin', 'Mapa ng perya sa dapit-hapon, may mga ilaw at Ferris wheel', 'Mapa ng pulang lupa, may lumang gasolinahan', 'Mapa ng caravan park sa paglubog ng araw, may higanteng tsinelas']
  },
  'cyber-dolls': {
    en: ['Close-up of Anya: short silver hair, one blue eye and one amber eye'],
    es: ['Primer plano de Anya: pelo plateado corto, un ojo azul y otro ámbar'],
    'pt-BR': ['Close de Anya: cabelo prateado curto, um olho azul e outro âmbar'],
    id: ['Anya dari dekat: rambut perak pendek, satu mata biru dan satu kuning'],
    fil: ['Malapitang kuha kay Anya: maikling pilak na buhok, isang matang asul at isang amber']
  },
  'cinderwrought': {
    en: ['A dieselpunk palace of smokestacks and spires under an orange sky, with an airship overhead'],
    es: ['Un palacio dieselpunk de chimeneas y agujas bajo un cielo naranja, con un dirigible en lo alto'],
    'pt-BR': ['Um palácio dieselpunk de chaminés e torres sob um céu laranja, com um dirigível no alto'],
    id: ['Istana dieselpunk dengan cerobong dan menara di bawah langit jingga, dengan kapal udara di atas'],
    fil: ['Palasyong dieselpunk na may mga tsimenea at tore sa ilalim ng kahel na langit, may airship sa itaas']
  }
};
window.ETS_ALT = function (g, n) {
  var a = window.ETS_ALTS[g.id] || {}, l = a[(window.ETS_I18N || {}).lang] || a.en || [];
  return l[n] || '';
};

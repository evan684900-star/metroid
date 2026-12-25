# D'où viennent les sons

Rien n'est synthétisé : la musique est jouée par des instruments enregistrés note par
note, les bruitages et le vent sont des prises de son réelles. Tout est en **CC0**
(domaine public), donc utilisable librement, même dans une version vendue.

## Musique
Composée pour le jeu (`tools/audio/compose.py`, `regions.py` et `treizieme.py`) et jouée avec
[VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE), de Versilian Studios
(CC0) : violons, violon seul, altos, violoncelles, contrebasse, harpe, flûte, hautbois,
cor, trombone, trompette, tuba, clarinette, basson, orgue, piano droit, glockenspiel, xylophone,
marimba, cloches tubulaires, cymbales, timbales, gong et grelots de traîneau (la monnaie du jeu). Dans les combats, les cordes
jouent en *spiccato* : une note, un coup d'archet sec. Pour la treizième heure s'ajoutent les
*pizzicati* des violons et des altos, la trompette bouchée, et des bois et des cuivres piqués.

| Fichier | Moment |
|---|---|
| `titre.mp3` | écran-titre et fin du prologue |
| `intro.mp3` | cinématique d'ouverture ; tout se brise à 16 secondes |
| `ruines.mp3` | exploration |
| `porte.mp3` | ouverture de la Grande Porte |
| `reliquaire.mp3` | exploration du Reliquaire |
| `combat.mp3` | dès qu'un ennemi attaque |
| `trone.mp3` | le trône, et la question de la Voix |
| `foret.mp3`, `mines.mp3`, `cathedrale.mp3`, `lac.mp3`, `royaume.mp3`, `coeur.mp3` | exploration de chaque région |
| `vents.mp3`, `rouage.mp3`, `ville.mp3`, `theatre.mp3`, `chambre.mp3` | les régions de la treizième heure. Toutes tournent autour de quatre notes : la, do, si, mi |
| `boss.mp3` | Gardien, Reine et Dévoreur |
| `boss-lame.mp3` | Chevalier du Silence |
| `boss-coeur.mp3` | Cœur de l'Abîme |
| `boss-vents.mp3`, `boss-rouage.mp3`, `boss-ville.mp3`, `boss-theatre.mp3`, `boss-hier.mp3` | la Nourrice, l'Horloger, l'Allumeur, Maître Fil, le Roi d'Hier |
| `fin.mp3` | la fin où l'on chante |

## Bruitages et ambiance
Prises de [freesound.org](https://freesound.org), découpées et mixées par
`tools/audio/effects.py` et, pour la treizième heure (`heures.mp3`), `tools/audio/treizieme-heure.py`. Licence CC0 vérifiée sur la page de chaque son.
Les voix des nouvelles créatures et des boss sont faites avec les mêmes prises, ralenties, retournées ou superposées.

| Usage | Prise | Auteur |
|---|---|---|
| pas | [walking on stone](https://freesound.org/people/HyperFoley/sounds/792077/) | HyperFoley |
| pas dans l’eau | [Splashing Stomps Impacts Shallow Water](https://freesound.org/people/ChristopherJngs/sounds/861370/) | ChristopherJngs |
| saut (étoffe), envol des oiseaux | [Large bird wing flutter.wav](https://freesound.org/people/anebulafont/sounds/651753/) | anebulafont |
| saut | [iron whoosh](https://freesound.org/people/squidge316/sounds/443466/) | squidge316 |
| réception | [Landing On The Ground [5]](https://freesound.org/people/SoundDesignForYou/sounds/646664/) | SoundDesignForYou |
| plongeon | [Splash](https://freesound.org/people/colorsCrimsonTears/sounds/547521/) | colorsCrimsonTears |
| plongeon | [splash_1.wav](https://freesound.org/people/genel/sounds/482953/) | genel |
| souffles, réveil, réapparition | [whisper.wav](https://freesound.org/people/IanStarGem/sounds/341841/) | IanStarGem |
| murmures, chœur des souvenirs | [Phantoms' Whispers](https://freesound.org/people/NicknameLarry/sounds/489897/) | NicknameLarry |
| lanterne qui s’allume | [Fire Ignite.wav](https://freesound.org/people/Jo000/sounds/687010/) | Jo000 |
| Grande Porte | [Stone Slab Door Grinding - Heavy Rock Scrape (Mono)](https://freesound.org/people/NahuelMartinez/sounds/844329/) | NahuelMartinez |
| Grande Porte | [DOORSton_Stone Door Opening, Secret Passage Entry](https://freesound.org/people/harrisonlace/sounds/833925/) | harrisonlace |
| grondement | [Heavy stone door opens 2](https://freesound.org/people/PostProdDog/sounds/578491/) | PostProdDog |
| vent | [AMBUndr_Subterranean Howling Wind Loop_KOLBYR_FREE SOUNDS](https://freesound.org/people/KolbyRFX/sounds/852822/) | KolbyRFX |
| vent | [wind howl window, slow 08.mp3](https://freesound.org/people/TRP/sounds/575243/) | TRP |
| gouttes dans la grotte | [Many drops of water in a big cave (Karstic system Ojo Guareña, Burgos, Spain)](https://freesound.org/people/nomadas/sounds/609161/) | nomadas |
| feu | [Hearthfire (Louder)](https://freesound.org/people/SilverIllusionist/sounds/836535/) | SilverIllusionist |
| lames et esquives | [Sword Swing 1](https://freesound.org/people/Nomagician/sounds/840716/) | Nomagician |
| lames et esquives | [swoosh.wav](https://freesound.org/people/PorkMuncher/sounds/263595/) | PorkMuncher |
| coup dans la chair | [Bloody Blade 2.wav](https://freesound.org/people/Kreastricon62/sounds/323526/) | Kreastricon62 |
| coups reçus et donnés | [Violent Crunch.mp3](https://freesound.org/people/Pancakebees/sounds/680329/) | Pancakebees |
| coup sur une armure | [Sword Swing Connect](https://freesound.org/people/GrayEpic/sounds/782966/) | GrayEpic |
| coup sur une armure | [Weapon, Sword, Metal sword, Swing, fast, impact](https://freesound.org/people/julianmateo_/sounds/522701/) | julianmateo_ |
| coup critique, Griffe | [Sword stab 1](https://freesound.org/people/ihitokage/sounds/395370/) | ihitokage |
| critique, ronces, rampants | [Bone Crack (1)](https://freesound.org/people/johnfolker/sounds/269025/) | johnfolker |
| herse | [Gate-Heavy-OpenClose-WAV.wav](https://freesound.org/people/Omnisis/sounds/336888/) | Omnisis |
| chaîne de la herse | [Boat_Chain_Creaking.wav](https://freesound.org/people/suonidigenova/sounds/55034/) | suonidigenova |
| ronces, coffre | [Wooden Creak](https://freesound.org/people/Mafon2/sounds/377552/) | Mafon2 |
| coffre | [Wood Chest Slid.3.wav](https://freesound.org/people/kforetek/sounds/146805/) | kforetek |
| mur qui s’ouvre | [Hidden Wall Opening](https://freesound.org/people/ertfelda/sounds/243699/) | ertfelda |
| éboulement | [rubble falling sound](https://freesound.org/people/jsabcyan/sounds/884958/) | jsabcyan |
| rampant | [Insect Animal Growl Chitter](https://freesound.org/people/SecureSubset/sounds/800277/) | SecureSubset |
| rampant | [insectoid monster clicking](https://freesound.org/people/LucasDuff/sounds/467700/) | LucasDuff |
| mort du rampant | [Surge Leech 2](https://freesound.org/people/scorpion67890/sounds/205754/) | scorpion67890 |
| rampant qui bondit | [Small Evil Creature Attack Shout 1](https://freesound.org/people/qubodup/sounds/744792/) | qubodup |
| rampant qui bondit | [Small Evil Creature Attack Shout 2](https://freesound.org/people/qubodup/sounds/744793/) | qubodup |
| esprit errant | [Ghost Moan 1.wav](https://freesound.org/people/SirBedlam/sounds/329519/) | SirBedlam |
| mort de l’esprit | [Cavernous Moan](https://freesound.org/people/magnuswaker/sounds/581090/) | magnuswaker |
| armure du chevalier | [Footstep Armor - Knight](https://freesound.org/people/Vrymaa/sounds/770065/) | Vrymaa |
| battements du Cœur | [heart beat lav mic](https://freesound.org/people/martian/sounds/787636/) | martian |
| voix du chevalier | [Monster Growl](https://freesound.org/people/Kurlyjoe/sounds/476947/) | Kurlyjoe |
| pas sur les feuilles | [Steps - Leaves.wav](https://freesound.org/people/kr-sound/sounds/545510/) | kr-sound |
| pas sur les feuilles | [Footsteps On Leaves](https://freesound.org/people/Sahand.Zangeneh/sounds/736279/) | Sahand.Zangeneh |
| pas sur le gravier, freinage | [SFX_Steps_Gravel_Walk.wav](https://freesound.org/people/GiocoSound/sounds/401345/) | GiocoSound |
| pas sur le marbre | [male-foot-walk-marble-stereo.aif](https://freesound.org/people/ragamuffin/sounds/118985/) | ragamuffin |
| pas sur la vase du lac | [Footsteps_Mountain_Boots_Mud_Mono.wav](https://freesound.org/people/Nox_Sound/sounds/548384/) | Nox_Sound |
| pas dans le Cœur | [Squishy Sounds; Near .wav](https://freesound.org/people/Shamewap/sounds/389689/) | Shamewap |
| pages du carnet | [Turn Page](https://freesound.org/people/KikeVilaplana/sounds/511402/) | KikeVilaplana |
| ciseaux | [Scissors Snipping in Air 170427_1459.wav](https://freesound.org/people/megashroom/sounds/390167/) | megashroom |
| affûtage | [knife sharpen whet stone](https://freesound.org/people/martian/sounds/759963/) | martian |
| ombrelle | [opening the umbrella.wav](https://freesound.org/people/filipiwo/sounds/463843/) | filipiwo |
| couture | [Clothes_1.wav](https://freesound.org/people/drewsimko/sounds/682871/) | drewsimko |
| étoffes de la boutique | [Blanket Movement 6](https://freesound.org/people/OwlStorm/sounds/320144/) | OwlStorm |
| plume, couture | [Ink Quill Writing on Parchment ASMR](https://freesound.org/people/brktkrgll/sounds/856167/) | brktkrgll |
| bourse, achats | [Pouch ofGold Coins Place Down on Wood.wav](https://freesound.org/people/The_Frisbee_of_Peace/sounds/575583/) | The_Frisbee_of_Peace |
| tic-tac | [Pocket Watch Ticking Loop](https://freesound.org/people/Robo9418/sounds/874974/) | Robo9418 |
| tic-tac, horloges | [Foley_Object_Clock_Old_Tick_Sequence_Stereo](https://freesound.org/people/Nox_Sound/sounds/790019/) | Nox_Sound |
| ressorts | [Winding Up a Music Box](https://freesound.org/people/wolfmagpie/sounds/760760/) | wolfmagpie |
| ressorts | [clock / music-box spring mechanism wind-up](https://freesound.org/people/OrbitalChiller/sounds/171233/) | OrbitalChiller |
| coucou | [Cuckoo Clock.wav](https://freesound.org/people/DiArchangeli/sounds/128177/) | DiArchangeli |
| cymbales du Remontoir | [cymbals2FB-7.flac](https://freesound.org/people/soneproject/sounds/459265/) | soneproject |
| girouette | [Morning rooster crow](https://freesound.org/people/JoMungus/sounds/719773/) | JoMungus |
| girouette, fer rouillé | [Metal Door Squeaking 8 (Medium)](https://freesound.org/people/MathewHenry/sounds/700705/) | MathewHenry |
| fer rouillé | [painful_squeek_rust.wav](https://freesound.org/people/j1987/sounds/335752/) | j1987 |
| jets de vapeur | [Steam.wav](https://freesound.org/people/sniperous/sounds/365071/) | sniperous |
| souffle sur une flamme | [blow_4](https://freesound.org/people/Dragon20C/sounds/803296/) | Dragon20C |
| flamme qui s’éteint | [Blowing Out Candle_shorter.wav](https://freesound.org/people/tlcolbe/sounds/406647/) | tlcolbe |
| Braise | [Match strike](https://freesound.org/people/Bertsz/sounds/524306/) | Bertsz |
| pantins | [Clatter wood_11.wav](https://freesound.org/people/deleted_user_2104797/sounds/349273/) | deleted_user_2104797 |
| pantins | [Mallory_Lowe_003_jenga.wav](https://freesound.org/people/mjl1551/sounds/620026/) | mjl1551 |
| bois du Théâtre | [Mokugyo.wav](https://freesound.org/people/jonopodmore/sounds/607215/) | jonopodmore |
| masques | [Clown Laugh](https://freesound.org/people/alexisrivera3d/sounds/808416/) | alexisrivera3d |
| Voile, linge | [Cloth Flapping On A Clothesline Gently](https://freesound.org/people/leonelmail/sounds/330639/) | leonelmail |
| engrenages | [Metal Ripple - Gearlike](https://freesound.org/people/exuberate/sounds/581257/) | exuberate |
| machines du Grand Rouage | [Sound Design Elements-Robot mechanism-020](https://freesound.org/people/AudioPapkin/sounds/813079/) | AudioPapkin |
| pas sur le métal | [metal catwalk footsteps.wav](https://freesound.org/people/vestibule-door/sounds/669095/) | vestibule-door |
| pas sur les planches | [Footsteps on wood](https://freesound.org/people/ChloePieterse/sounds/764473/) | ChloePieterse |

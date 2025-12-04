import type { GeneratorConfig } from '../types'
import { BRAND_CORPUS } from './phonotactics-data'

/**
 * 🎛️ MAIN CONFIG - Edit this to tune your generation!
 *
 * You can override any defaults here. See config/defaults.ts for all options.
 */
export const CONFIG_OVERRIDES: Partial<GeneratorConfig> = {
	// --- OUTPUT ---
	topN: 200,
	tld: 'ai',
	wordLength: 4,

	// --- GENERATION MODE ---
	generationMode: 'template',

	// --- TEMPLATES ---
	// Balanced mix - CVCV primary, CVVC boosted, VCVC minimized
	templates: {
		CVCV: { enabled: true, weight: 1.5 }, // keli, noro, riva - best for brands
		CVVC: { enabled: true, weight: 1.8 }, // BOOSTED - kael, neer, vian - smooth tech
		CCVC: { enabled: true, weight: 1.4 }, // trak, brek, plim - edgy startup vibe
		VCVC: { enabled: true, weight: 0.3 }, // MINIMAL - too many suffix-like
		CVCC: { enabled: false, weight: 0 }, // bask, mint - too common-word-like
		CCVV: { enabled: false, weight: 0 }, // bloo, glee - awkward
		VCCV: { enabled: true, weight: 1.2 } // armo, elki - interesting pattern
	},

	// --- SCORING WEIGHTS ---
	// KEY INSIGHT: n-gram scores from English text reward "the", "tion", etc.
	// We need to MINIMIZE n-gram influence and MAXIMIZE brand-trained signals
	scoring: {
		method: 'trigram',
		useStartEndTokens: true,
		weights: {
			ngramScore: 0.05, // WAY DOWN - English text patterns hurt us
			brandabilityScore: 0.4, // Higher - letter aesthetics matter most
			templateBonus: 0.15, // REDUCED - prevent template monoculture
			positionScore: 0.05 // LOW - less important
		}
	},

	// --- BRANDABILITY ---
	// Boost letters that make names feel modern and memorable
	// Balanced to avoid too much -ero/-ino clustering
	brandability: {
		enabled: true,
		softConsonantBonus: 0.15, // l, m, n, r, v - friendly sounds
		sharpConsonantBonus: 0.12, // k, z - modern/techy
		vowelStartBonus: 0.02, // REDUCED - was boosting suffix-like VCVC too much
		penaltyLetters: {
			q: -0.5, // Almost never works
			x: -0.2, // Often forced
			j: -0.1, // Can be awkward
			w: -0.08 // Heavy sounding
		},
		bonusLetters: {
			o: 0.10, // Rounded, friendly (Miro, Sono)
			a: 0.12, // Open, accessible (Kiva, Asana)
			i: 0.06, // REDUCED - was causing -ini cluster
			e: 0.08, // Natural ending
			u: 0.08, // Unique sound (Roku, Hulu)
			k: 0.14, // Sharp but clean (Roku, Nike)
			v: 0.12, // Modern, dynamic (Vero, Kiva)
			l: 0.08, // Smooth, flowing
			r: 0.06, // Strong but not harsh
			n: 0.06, // REDUCED - was causing -ini cluster
			m: 0.10, // Rounded sound
			z: 0.08 // Techy edge
		}
	},

	// --- MARKOV (train on brand names) ---
	// Trained on brands - but reduce weight to allow pattern diversity
	// (the corpus is mostly CVCV, so high weight = all CVCV)
	markov: {
		enabled: true,
		chainLength: 3,
		scoreWeight: 0.2, // Balanced - help filter fragment-like sequences
		trainingCorpus: BRAND_CORPUS
	},

	// --- FILTERS ---
	// Exclude patterns that feel like English word fragments
	filters: {
		minScore: -Infinity,
		excludePatterns: [
			// Common English prefixes/suffixes that feel like fragments
			'^the', // ther, them, then - just "the" + letter
			'^and', // ande, ando - just "and" + letter
			'tion$', // ends in -tion (suffix fragment)
			'ment$', // ends in -ment (suffix fragment)
			'ness$', // ends in -ness
			'ould$', // would, could, should fragments
			'^wh', // what, when, where fragments
			'^th[aeiou]t', // that, this patterns
			'ever$', // whatever, however fragments
			'^ever', // ever- fragments
			'^over', // over- fragments
			'ther$', // other, father fragments
			'^fore', // fore- fragments
			'here$', // where, there fragments
			'^here', // here- fragments
			'ight$', // light, right fragments
			'^with', // with- fragments
			// Common real words that aren't unique brand names
			'^hero$',
			'^zero$',
			'^nero$',
			'^line$',
			'^nike$',
			'^lego$',
			'^wine$',
			'^dine$',
			'^fine$',
			'^mine$',
			'^pine$',
			'^vine$',
			'^loom$',
			'^room$',
			'^boom$',
			'^doom$',
			'^zoom$',
			'^halo$',
			'^solo$',
			'^yolo$',
			'^polo$',
			'^diva$',
			'^viva$',
			'^kilo$',
			'^memo$',
			'^demo$',
			'^cafe$',
			'^mode$',
			'^code$',
			'^node$',
			'^dose$',
			'^milo$',
			'^silo$',
			'^nino$',
			'^dino$',
			'^wino$',
			'^uber$',
			'^lyft$',
			'^oven$',
			'^open$',
			'^even$',
			'^ever$',
			'^oval$',
			'^iron$',
			'^upon$',
			// CVVC real words
			'^near$',
			'^dear$',
			'^year$',
			'^tear$',
			'^hear$',
			'^sear$',
			'^lear$',
			'^rear$',
			'^bear$',
			'^fear$',
			'^gear$',
			'^wear$',
			'^lion$',
			'^neon$',
			'^peon$',
			// VCCV real words
			'^able$',
			'^ache$',
			'^acre$',
			'^also$',
			'^into$',
			// VCVC real words
			'^amen$',
			'^apes$',
			'^axes$',
			'^ices$',
			'^ages$',
			'^olin$',
			// Common words/names
			'^nano$',
			'^nana$',
			'^mana$',
			'^lana$',
			'^dion$',
			'^gino$',
			'^juno$',
			'^nori$',
			'^nona$',
			'^mona$',
			'^rona$',
			// Well-known existing company/product names
			'^roku$',
			'^jira$',
			'^miro$',
			'^tivo$',
			'^kiva$',
			'^reno$',
			'^vino$',
			'^domo$',
			'^modo$',
			'^fora$',
			'^heli$',
			'^pear$',
			'^allo$',
			'^noom$',
			// Suffix fragments
			'^sion$',
			'^tion$',
			// VCVC real words and names to filter
			'^anal$',
			'^omen$',
			'^alan$',
			'^erin$',
			'^aven$',
			'^amin$',
			'^aran$',
			'^evan$',
			'^ivan$',
			'^oman$',
			'^ural$',
			'^oral$',
			'^akin$',
			'^opal$',
			'^emit$',
			'^edit$',
			'^icon$',
			'^idol$',
			'^item$',
			'^ital$',
			'^eden$',
			'^adam$',
			'^omar$',
			'^emir$',
			'^amir$',
			'^ural$',
			'^uran$',
			// Ending clusters to limit
			'ero$', // Too many -ero names dominating
			'oom$', // Too many -oom names
			// Real English words
			'^lean$',
			'^real$',
			'^rain$',
			'^rein$',
			'^than$',
			'^tres$',
			'^reen$',
			'^rout$',
			'^roun$',
			'^mean$',
			'^bean$',
			'^dean$',
			'^sean$',
			'^wean$',
			'^teat$',
			'^neat$',
			'^beat$',
			'^feat$',
			'^heat$',
			'^meat$',
			'^peat$',
			'^seat$',
			'^veal$',
			'^deal$',
			'^heal$',
			'^meal$',
			'^peal$',
			'^seal$',
			'^teal$',
			'^zeal$',
			'^loon$',
			'^thin$',
			'^leal$',
			'^slat$',
			'^nein$',
			'^cion$',
			'^sion$',
			'^pion$',
			'^reat$',
			'^bion$',
			'^gion$',
			'^mion$',
			'^tred$',
			'^bred$',
			'^shred$',
			'^sman$',
			'^slac$',
			'^alle$',
			'^alli$',
			'^alla$',
			'^ream$',
			'^slas$',
			'^lool$',
			'^hein$',
			'^ille$',
			'^ethe$',
			'^ithe$',
			'^othe$',
			'^neen$',
			'^fion$',
			'^kion$',
			'^hion$',
			'^trec$',
			'^trer$',
			'^slar$',
			'^stan$',
			'^main$',
			'^neal$',
			'^sain$',
			'^ente$',
			'^enti$',
			'^enta$',
			'^rour$',
			'^tret$',
			'^nean$',
			'^hean$',
			'^tean$',
			'^rean$',
			'^noun$',
			'^lain$',
			'^elle$',
			'^ster$',
			'^inte$',
			'^ento$',
			'^erce$',
			'^athe$',
			'^sher$',
			'^thar$',
			'^gain$',
			'^pain$',
			'^vain$',
			'^wain$',
			'^bain$',
			'^cain$',
			'^fain$',
			'^onan$',
			'^rian$',
			// Real words that slipped through
			'^plan$',
			'^read$',
			'^slam$',
			'^stor$',
			'^tron$',
			'^ston$',
			'^lean$',
			'^lead$',
			'^leam$',
			'^leas$',
			'^leat$',
			'^loor$',
			'^tain$',
			'^nain$',
			'^main$',
			'^rain$',
			'^rein$',
			'^mein$',
			'^lein$',
			'^nour$',
			'^econ$',
			// Suffix-like patterns that feel fragmentary
			'ible$', // -ible (doable, visible)
			'uble$', // -uble (double, trouble)
			'oble$', // -oble (noble)
			'eble$', // -eble
			'able$', // -able (capable)
			// -in/-en suffix clusters that feel like fragments
			'^emen$',
			'^imen$',
			'^inin$',
			'^enin$',
			'^anin$',
			'^onin$',
			'^imin$',
			'^emin$',
			// Generic suffix-like VCVC
			'^eral$',
			'^inal$',
			'^onal$',
			'^enal$',
			// Looks like English fragments
			'^elan$',
			'^evel$',
			'^ante$',
			'^inti$',
			'^inta$',
			'^ella$',
			'^elli$',
			'^illi$',
			'^illa$',
			// More real words
			'^this$',
			'^look$',
			'^gran$',
			'^lien$',
			'^shan$',
			'^than$',
			'^ries$',
			'^houn$',
			'^neas$',
			'^vean$',
			'^reir$',
			'^roul$',
			'^rial$',
			// CCVC fragments that feel like word parts
			'^smen$',
			'^dren$',
			'^prin$',
			'^smin$',
			'^scon$',
			'^scel$',
			'^treg$',
			'^tref$',
			// Names/places
			'^edin$',
			'^etha$',
			'^erin$',
			'^omer$',
			'^erma$',
			'^lina$',
			// More real words
			'^star$',
			'^skin$',
			'^shin$',
			'^erne$',
			'^neam$',
			'^rair$',
			'^slal$',
			'^thas$',
			'^heen$',
			'^neir$',
			// English suffix patterns
			'ance$',
			'ence$',
			'ince$',
			'ende$',
			'onte$',
			// More real words
			'^clan$',
			'^seen$',
			'^stal$',
			'^sten$',
			'^reer$',
			'^trar$',
			'^dran$',
			'^cren$',
			'^smon$',
			'^rier$',
			'^tior$',
			'^oner$',
			'^emer$',
			// VCCV suffix-like patterns
			'erse$',
			'ersa$',
			'ersi$',
			'erso$',
			'ensa$',
			'ense$',
			'ensi$',
			'onti$',
			'onsa$',
			'onse$',
			'onsi$',
			'onso$',
			'erta$',
			'erti$',
			'erte$',
			'erto$',
			'endi$',
			'endo$',
			'indi$',
			'indo$',
			'insi$',
			'insa$',
			'inse$',
			'asti$',
			'asto$',
			'esti$',
			'esto$',
			'isti$',
			'isto$',
			'ista$',
			'iste$',
			'ormi$',
			'ormo$',
			'armi$',
			'armo$',
			'ermi$',
			'ermo$',
			'^once$',
			'^unde$',
			// Final real words cleanup
			'^loot$',
			'^rail$',
			'^heir$',
			'^chan$',
			'^thal$',
			'^zeno$',
			'^tram$',
			'^pron$',
			'^toun$',
			'^reac$',
			'^zion$',
			'^lood$',
			'^coun$',
			'^moun$',
			'^noul$',
			'^drin$',
			'^nien$',
			'^reel$',
			'^leen$',
			'^lial$',
			'^crin$',
			'^snon$',
			'^erer$',
			'^thil$',
			// Real words from latest runs
			'^chat$', '^keen$', '^twit$', '^time$', '^teen$', '^deer$', '^been$',
			'^tone$', '^laid$', '^swan$', '^slab$', '^mini$', '^raid$', '^rite$',
			'^hone$', '^ones$', '^dior$', '^avon$', '^cron$', '^bose$', '^elon$',
			'^naim$', '^neer$', '^reep$', '^rees$', '^mear$', '^cear$', '^keer$',
			'^lier$', '^nier$', '^rior$', '^nior$',
			// Common 4-letter real words (comprehensive)
			'^none$', '^lone$', '^cone$', '^done$', '^dove$', '^gone$', '^lose$',
			'^rose$', '^nose$', '^case$', '^role$', '^same$', '^rare$', '^robe$',
			'^move$', '^bone$', '^love$', '^care$', '^pose$', '^lime$', '^cite$',
			'^sore$', '^dare$', '^lite$', '^like$', '^hose$', '^nave$', '^pare$',
			'^mare$', '^hare$', '^tare$', '^lore$', '^more$', '^bore$', '^core$',
			'^fore$', '^gore$', '^pore$', '^wore$', '^yore$', '^dine$', '^line$',
			'^vine$', '^wine$', '^bine$', '^mine$', '^pine$', '^nine$', '^site$',
			'^bite$', '^mite$', '^kite$', '^file$', '^tile$', '^bile$', '^pile$',
			'^mile$', '^vile$', '^wile$', '^rile$', '^side$', '^hide$', '^ride$',
			'^tide$', '^wide$', '^bide$', '^game$', '^name$', '^fame$', '^came$',
			'^dame$', '^lame$', '^tame$', '^home$', '^some$', '^come$', '^dome$',
			'^rome$', '^tome$', '^hope$', '^rope$', '^cope$', '^dope$', '^mope$',
			'^nope$', '^pope$', '^note$', '^vote$', '^dote$', '^mote$', '^rote$',
			'^tote$', '^race$', '^face$', '^lace$', '^pace$', '^mace$', '^base$',
			'^vase$', '^ease$', '^page$', '^cage$', '^rage$', '^sage$', '^wage$',
			'^fire$', '^hire$', '^tire$', '^wire$', '^sire$', '^mire$', '^dire$',
			'^here$', '^mere$', '^were$', '^cure$', '^pure$', '^sure$', '^lure$',
			'^save$', '^wave$', '^cave$', '^gave$', '^have$', '^pave$', '^rave$',
			'^give$', '^live$', '^five$', '^hive$', '^dive$', '^wove$', '^cove$',
			'^fuse$', '^muse$', '^ruse$', '^fume$', '^dune$', '^tune$', '^june$',
			'^rule$', '^mule$', '^yule$', '^tale$', '^male$', '^pale$', '^sale$',
			'^bale$', '^gale$', '^vale$', '^dale$', '^sole$', '^hole$', '^pole$',
			'^mole$', '^dole$', '^bole$', '^vole$', '^date$', '^fate$', '^gate$',
			'^hate$', '^late$', '^mate$', '^rate$', '^sate$', '^pate$', '^lake$',
			'^make$', '^take$', '^wake$', '^bake$', '^cake$', '^fake$', '^rake$',
			'^sake$', '^zone$', '^ozone$',
			// Common names to exclude
			'^nora$', '^dora$', '^rita$', '^lisa$', '^tina$', '^sara$', '^dana$',
			'^mila$', '^hana$', '^mona$', '^lena$', '^nina$', '^vera$', '^zara$',
			'^lara$', '^kara$', '^tara$', '^mara$', '^cara$', '^rina$', '^lina$',
			'^gina$', '^dina$', '^anna$', '^emma$', '^rosa$', '^luna$', '^ella$',
			'^maya$', '^lila$', '^cora$', '^vida$', '^nada$', '^lola$', '^fiona$',
			'^yeti$', '^visa$', '^levi$', '^sofi$', '^novo$', '^sono$', '^tele$',
			// VCVC suffix-like patterns to exclude
			'^ason$', '^ater$', '^eson$', '^iter$', '^eter$', '^eder$', '^ader$',
			'^eber$', '^ider$', '^oter$', '^uter$', '^aler$', '^eler$', '^iler$',
			'^oler$', '^uler$', '^aner$', '^ener$', '^iner$', '^oner$', '^uner$',
			'^ason$', '^ison$', '^oson$', '^uson$', '^elon$', '^ilon$', '^olon$',
			'^aton$', '^eton$', '^iton$', '^oton$', '^uton$',
			// More real words/brands
			'^rica$', '^cana$', '^fila$', '^mica$', '^dona$', '^veri$',
			'^sper$', '^clar$', '^plar$', '^shar$', '^veda$', '^rove$',
			'^citi$', '^mose$', '^rese$', '^vere$', '^nova$', '^niko$',
			'^fone$', '^pora$', '^hora$', '^tico$', '^deco$', '^limo$',
			'^econ$', '^ocon$', '^acon$', '^icon$',
			// Profanity/problematic words
			'^shat$', '^shit$', '^piss$', '^crap$', '^damn$', '^hell$', '^slut$',
			'^alco$', '^esla$', '^leno$', '^ikon$', '^emon$', '^pone$', '^anta$',
			// More suffix-like VCVC
			'^aves$', '^ives$', '^oves$', '^eves$', '^ises$', '^ases$', '^oses$',
			'^anes$', '^enes$', '^ines$', '^ones$', '^unes$',
			// Words that sound like fragments
			'^hase$', '^tose$', '^cose$', '^lase$', '^nase$', '^rase$',
			'^gare$', '^nare$', '^lare$', '^sare$', '^vare$',
			// Known brands and real words
			'^avis$', '^anon$', '^acer$', '^lane$', '^hara$', '^aver$',
			'^iden$', '^orel$', '^oder$', '^novo$', '^camo$', '^lane$',
			'^hera$', '^sami$', '^tura$', '^yana$', '^kana$', '^gana$',
			'^mina$', '^bora$', '^vana$', '^nica$', '^lica$', '^nota$',
			// More real words and fragments
			'^ware$', '^para$', '^soni$', '^evis$', '^enon$', '^olar$',
			'^erol$', '^evin$', '^aper$', '^atos$', '^itos$', '^esel$',
			'^otel$', '^etel$', '^itel$', '^eman$', '^oper$', '^eper$',
			// More real words
			'^mega$', '^puma$', '^fare$', '^atel$', '^nese$', '^alar$',
			'^rara$', '^numa$', '^deno$', '^gove$', '^sove$', '^tove$',
			'^reem$', '^reet$', '^lior$', 			'^rale$', '^scom$', '^cano$',
			// Final cleanup - remaining real words
			'^bare$', '^leer$', '^ober$', '^rike$', '^trol$', '^aldi$',
			'^aman$', '^oden$', '^acom$', '^leve$', '^drel$', '^vara$'
		],
		includePatterns: [],
		excludeRealWords: false
	}
}

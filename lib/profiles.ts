// Report profiles (the sections inside each report), shown as a slider on the homepage
// and as their own "Learn more" page: /products/<product>/<slug>/
// Titles and descriptions: exactly as in Genomics' slides (website.pptx, Nov 2026).
// A profile only appears on the site once it has a photo (`image`).
// Photos: portrait, cropped to 3:4 (900×1200) in public/images/profiles/<product>/.

export type Profile = {
  product: "origene" | "littlegeneius" | "dtect-pgx";
  slug: string; // web address part, e.g. "derma"
  title: string; // shown without the product name, e.g. "Derma"
  image: string | null;
  text: string;
};

export const profiles: Profile[] = [
  {
    product: "origene",
    slug: "derma",
    title: "Derma",
    image: "/images/profiles/origene/derma.jpg",
    text: "Genetics can influence how your skin appears. Besides environmental factors, genetics may be responsible for the traits of your skin, and even the development of skin conditions and diseases. When certain genes do not function correctly, proper functioning and aesthetics of your skin may be affected. Knowing how genes influence your skin can help you take various precautions, remedies and treatments to protect your skin.",
  },
  {
    product: "origene",
    slug: "wellness",
    title: "Wellness",
    image: "/images/profiles/origene/wellness.jpg",
    text: "In your quest for better health, you will need a deeper understanding of your body. Genetic screening can identify wellness and fitness traits that may affect your quality of life. Armed with this information, you can work closely with a health or wellness practitioner to develop suitable wellness management programs to maximize your long-term health and wellbeing, because an ounce of prevention is always better than a pound of cure.",
  },
  {
    product: "origene",
    slug: "sport-fitness",
    title: "Sport & Fitness",
    image: "/images/profiles/origene/sport-fitness.jpg",
    text: "Whether you are a professional athlete, a leisure gym-goer, or an aspiring Olympian, you can train more efficiently by understanding your genetic strengths and weaknesses. With genetic screening, you can discover which forms of exercise will produce the best results for you, and how your genetics may affect your performance in sports or fitness training. Harness your genetic strengths today to improve your sports and fitness performance, and reach your potential.",
  },
  {
    product: "origene",
    slug: "behavioural-physical-traits",
    title: "Behavioural & Physical Traits",
    image: "/images/profiles/origene/behavioural-physical-traits.jpg",
    text: "DNA contains genetic information for each person, including physical features associated with how you look and also behaviors that you exhibit. A trait is a specific characteristic of a person, and children inherit a range of traits from their parents when copies of genes are passed down. Knowing your genetic traits will help you to understand what makes you, ‘YOU’. Besides genetic factors, traits can also be influenced by your environment.",
  },
  {
    product: "origene",
    slug: "cardio-metabolic",
    title: "Cardio & Metabolic",
    image: "/images/profiles/origene/cardio-metabolic.jpg",
    text: "Cardiovascular diseases are the leading cause of mortality in the world. The earlier cardiovascular diseases are detected, the easier it is to treat them. Besides cardiovascular diseases, our metabolic health is also important. Being metabolically healthy means that your body can respond properly to food, which may lower your risks of a range of non-communicable diseases. Know your genetic risks early, so that you can take necessary steps to minimize your health risks.",
  },
  {
    product: "origene",
    slug: "onco",
    title: "Onco",
    image: "/images/profiles/origene/onco.jpg",
    text: "Cancer is caused by damage to DNA, and it manifests as uncontrollable growth of abnormal cells which spread to surrounding tissues and organs. Among the major factors that contribute to cancer are genetics, lifestyle, infection and the environment. While little can be done to change genetic factors that contribute to cancer, knowing your genetic risks can help to narrow down the types of cancers to look out for. Earlier and regular screening or other appropriate actions can then be taken to address the risks.",
  },
  {
    product: "origene",
    slug: "neuro",
    title: "Neuro",
    image: "/images/profiles/origene/neuro.jpg",
    text: "Neurological disorders affect the brain and nerves throughout the body. Structural, biochemical or electrical abnormalities in the brain, spinal cord or nerves can result in a range of symptoms, where some symptoms may be similar. Therefore, knowing whether you have certain genetic predispositions can help a doctor to determine whether further investigation is necessary. This can then be followed up with personalized clinical management or treatment strategies.",
  },
  {
    product: "origene",
    slug: "allergy",
    title: "Allergy",
    image: "/images/profiles/origene/allergy.jpg",
    text: "Imagine your DNA as a cookbook that guides how your body functions. Some people have \"special ingredients\" in their recipes that make them more prone to allergies. Genetic screening is like checking the cookbook to spot these unique ingredients and determine if you might be sensitive to certain allergens.",
  },
  {
    product: "origene",
    slug: "childhood-onset-disease",
    title: "Childhood-Onset Disease",
    image: "/images/profiles/origene/childhood-onset-disease.jpg",
    text: "The early years of a child's life are among the most precious for parents. It is vital to detect the risks of any illnesses or conditions, which may hinder or drastically impact the physical and mental development of a child, as early as possible. For parents with children who are suffering from an unidentified inherited illness or condition, genetic screening may help to prevent years of unnecessary testing and worrying about the unknown.",
  },
  {
    product: "littlegeneius",
    slug: "personality-traits",
    title: "Personality Traits",
    image: "/images/profiles/littlegeneius/personality-traits.jpg",
    text: "Refers to consistent patterns of thinking, feeling, and behaving that influence how an individual interacts with others, responds to situations, and regulates emotions and impulses.",
  },
  {
    product: "littlegeneius",
    slug: "emotional-intelligence",
    title: "Emotional Intelligence",
    image: "/images/profiles/littlegeneius/emotional-intelligence.jpg",
    text: "Indicates the capacity to perceive, understand, manage, and influence emotions in oneself and others, supporting effective communication, interpersonal relationships, and overall well-being.",
  },
  {
    product: "littlegeneius",
    slug: "iq-academic-talents",
    title: "IQ & Academic Talents",
    image: "/images/profiles/littlegeneius/iq-academic-talents.jpg",
    text: "Encompasses cognitive abilities and learning skills that contribute to intellectual performance, including problem-solving, memory, reasoning, and academic achievement.",
  },
  {
    product: "littlegeneius",
    slug: "sport-talents",
    title: "Sport Talents",
    image: "/images/profiles/littlegeneius/sport-talents.jpg",
    text: "Represents physical and physiological traits that enhance performance in athletic and physical activities, including strength, endurance, agility, and speed.",
  },
  {
    product: "littlegeneius",
    slug: "child-onset-disease",
    title: "Child-Onset Disease",
    image: "/images/profiles/littlegeneius/child-onset-disease.jpg",
    text: "Refers to medical conditions that typically manifest during childhood, which may affect growth, development, and long-term health outcomes.",
  },
  {
    product: "littlegeneius",
    slug: "nutrient-metabolism",
    title: "Nutrient Metabolism",
    image: "/images/profiles/littlegeneius/nutrient-metabolism.jpg",
    text: "How the body naturally processes and uses key nutrients, including vitamins, minerals, proteins, and fats. This includes how efficiently nutrients are absorbed, broken down, and utilised to support growth, energy, and overall health.",
  },
  {
    product: "dtect-pgx",
    slug: "gastrointestinal",
    title: "Gastrointestinal",
    image: "/images/profiles/dtect-pgx/gastrointestinal.jpg",
    text: "Your body’s rate of breaking down gastrointestinal and metabolic drugs directly influences symptom relief and blood sugar stability. Genetic insights reveal whether common acid-reducing drugs or anti-diabetic medications will work effectively or if altered absorption could lead to suboptimal control or stomach irritation.",
  },
  {
    product: "dtect-pgx",
    slug: "cardiovascular-health",
    title: "Cardiovascular Health",
    image: "/images/profiles/dtect-pgx/cardiovascular-health.jpg",
    text: "Heart medications are often taken long-term. Genetic profiling identifies whether standard statin doses could trigger muscle toxicity (myopathy) or if specific antihypertensive drugs will fail to lower blood pressure adequately, eliminating dangerous trial-and-error in cardiovascular care.",
  },
  {
    product: "dtect-pgx",
    slug: "urology",
    title: "Urology",
    image: "/images/profiles/dtect-pgx/urology.jpg",
    text: "Hormonal and urological therapies depend heavily on balanced clearance pathways. Understanding your genetic sensitivity enables more tailored hormone therapy, minimizing unwanted metabolic side effects and maximizing clinical efficacy.",
  },
  {
    product: "dtect-pgx",
    slug: "infection",
    title: "Infection",
    image: "/images/profiles/dtect-pgx/infection.jpg",
    text: "When battling serious bacterial, viral, or fungal infections, speed and accuracy are crucial. Genetic screening uncovers whether specific antivirals or antibiotics carry high toxicity risks (such as liver strain or severe hypersensitivity reactions), ensuring immediate, safe intervention.",
  },
  {
    product: "dtect-pgx",
    slug: "anticancer-agent",
    title: "Anticancer Agent",
    image: "/images/profiles/dtect-pgx/anticancer-agent.jpg",
    text: "Oncology and immunosuppressive drugs have potent physiological effects. A genetic mismatch in drug-clearing enzymes can result in dangerous drug accumulation or early treatment resistance; this test highlights which therapies can be administered safely and which require close therapeutic monitoring.",
  },
  {
    product: "dtect-pgx",
    slug: "rheumatology",
    title: "Rheumatology",
    image: "/images/profiles/dtect-pgx/rheumatology.jpg",
    text: "Everyday pain and arthritis medications are processed through specific liver enzyme pathways. Screening flags inherited risks for cardiovascular toxicity, gastrointestinal side effects, or poor pain relief, guiding you toward the safest pain-relief alternatives.",
  },
  {
    product: "dtect-pgx",
    slug: "neurology",
    title: "Neurology",
    image: "/images/profiles/dtect-pgx/neurology.jpg",
    text: "Mental health and neurological medications often take weeks to evaluate clinically. Genetic profiling reveals whether you are a rapid or poor metabolizer of central nervous system drugs, helping avoid severe cutaneous reactions (e.g., Stevens-Johnson Syndrome with certain antiepileptics) and pinpointing effective psychiatric therapies faster.",
  },
  {
    product: "dtect-pgx",
    slug: "psychotropic",
    title: "Psychotropic",
    image: "/images/profiles/dtect-pgx/psychotropic.jpg",
    text: "Mental health therapies often require weeks to take effect, and finding the right medication traditionally involves frustrating trial-and-error. Genetic variations in metabolic enzymes and brain receptors directly determine how quickly your body clears these medications and your sensitivity to side effects. Screening uncovers whether standard doses could lead to excessive sedation, agitation, or severe adverse events, helping your physician pinpoint an effective, well-tolerated therapy much faster.",
  },
  {
    product: "dtect-pgx",
    slug: "diabetes",
    title: "Diabetes",
    image: "/images/profiles/dtect-pgx/diabetes.jpg",
    text: "Maintaining steady blood sugar levels is vital to preventing long-term cardiovascular and metabolic complications. Your genetic profile influences both drug absorption and tissue responsiveness, revealing why a medication that works well for someone else might cause poor glycemic control or severe gastrointestinal intolerance for you. Testing enables personalized therapy selection to achieve safe, optimal blood glucose targets from the start.",
  },
  {
    product: "dtect-pgx",
    slug: "immunology",
    title: "Immunology",
    image: "/images/profiles/dtect-pgx/immunology.jpg",
    text: "Treatments for autoimmune disorders (such as rheumatoid arthritis, lupus, and inflammatory bowel disease) and post-transplant care carry very narrow safety margins. Genetic profiling flags whether altered drug clearance could lead to dangerous drug accumulation—increasing the risk of severe infections or organ strain—or if accelerated breakdown might result in inadequate disease suppression, ensuring these powerful therapies are dosed safely and effectively.",
  },
  {
    product: "dtect-pgx",
    slug: "pain",
    title: "Pain",
    image: "/images/profiles/dtect-pgx/pain.jpg",
    text: "Pain tolerance and drug responsiveness vary dramatically from person to person. Many common painkillers (such as codeine and tramadol) are prodrugs that rely on liver enzymes to be converted into their active, pain-relieving forms. Genetic screening identifies whether you are a poor metabolizer who will experience little to no pain relief, or an ultra-rapid metabolizer at risk of dangerously high active drug levels leading to severe sedation or respiratory depression. Testing empowers clinicians to choose the safest, most effective pain therapy for acute injuries, chronic conditions, or post-surgical recovery without unnecessary trial and error.",
  },
];

/** profiles ready to show (they have a photo) */
export const liveProfiles = (product?: Profile["product"]) =>
  profiles.filter((p) => p.image && (!product || p.product === product));

export const getProfile = (product: string, slug: string) =>
  profiles.find((p) => p.product === product && p.slug === slug && p.image);

/** first sentence, used as the short line on the slider card */
export const shortText = (p: Profile) => p.text.match(/^.+?[.!?](\s|$)/)?.[0].trim() ?? p.text;

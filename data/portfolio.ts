// EDIT THIS FILE. Everything marked [YOUR ...] is a placeholder.
export const profile = {
  name: "Rafasya",
  personnelId: "TVA-676767",
  email: "rafasya35101@gmail.com",
  phone: "+62 852-8352-8533", // e.g. +62 812-3456-7890
  instagram: "@Rafahhptrr_", // e.g. @username or https://instagram.com/username
  others: [] as { label: string; href: string }[],
  siteUrl: "https://example.com",
  intro: "Welcome to my personal portofolio. Explore my background, technical skills, certificates, and creative works.",
};
export const about = {
  summary: "Active student with innovative, creative mindset, and strong adaptability. Highly motivated to develop self potential in creative division, while prioritizing creativity and art to make a positive contribution to the school",
  education: [{ school: "11th Grade Global Mandiri Senior High School", detail: "XI-Athena" }],
  interests: ["• Graphic Design & Visual Communication • Digital Illustration & Creative Art • Creative Content Development • Crafting & DIY Projects • Exploring New Creative Ideas"],
  background: "I'm a variant, burdened with the glorious purpose of joining the Student Council and bringing creativity to another timeline.",
  goals: "To maximize my creative potential, transform my skills and passion into meaningful contributions, and inspire innovation within the school community.",
};
// Ganti "name" dan "desc". Tambah atau hapus baris sesuka kamu, cabangnya ikut menyesuaikan.
// Ikon opsional: taruh gambar di public/images/icons/ lalu tambahkan icon: "/images/icons/nama.svg"
export type Skill = { name: string; desc?: string; icon?: string };
export const skills: { category: string; code: string; items: Skill[] }[] = [
  {
    category: "Hard Skills", code: "HS-01", items: [
      { name: "Craft Skill", desc: "Handmade & DIY projects" },
      { name: "Graphic Design", desc: "Posters & visual content" },
      { name: "Visual Art & Digital Illustration", desc: "Drawing and digital artwork" },
      { name: "Basic Video Editing", desc: "Cutting, text & transitions" },
      { name: "Basic Web Development", desc: "Building simple websites" },
    ]
  },
  {
    category: "Soft Skills", code: "SS-02", items: [
      { name: "Creative Thinking", desc: "Exploring fresh ideas" },
      { name: "Problem Solving", desc: "Finding practical solutions" },
      { name: "Time Management", desc: "Planning and meeting deadlines" },
      { name: "Adaptability", desc: "Quick to adjust and learn" },
      { name: "TeamWork & Collaboration", desc: "Working well with others" },
    ]
  },
];
export type Item = { title: string; category: string; image?: string; issuer?: string; date?: string; link?: string };
// image: path under /public, e.g. "/images/certificates/my-cert.png"
export const certificates: Item[] = [
  { title: "SOS Volunteer", category: "Certificate", image: "/images/certificates/my-cert1.png" },
  { title: "Festaria Comitee", category: "Certificate", image: "/images/certificates/my-cert2.png" },
  { title: "Festaria Comitee", category: "Certificate", image: "/images/certificates/my-cert3.png" },
  { title: "CCC Volunteer", category: "Certificate", image: "/images/certificates/my-cert4.png" },
  { title: "IICF Comitee", category: "Certificate", image: "/images/certificates/my-cert5.png" },
  { title: "IICF Comitee", category: "Certificate", image: "/images/certificates/my-cert6.png" },
  { title: "Glenovare Comitee", category: "Certificate", image: "/images/certificates/my-cert7.png" },
  { title: "Rumah pintar Volunteer", category: "Certificate", image: "/images/certificates/my-cert8.png" },
];
// image: path under /public, e.g. "/images/designs/my-design.png"
export const designs: Item[] = [
  { title: "Athena Student Card", category: "Graphic Design", image: "/images/designs/art1.png" },
  { title: "Festaria Proposal Background", category: "Digital Illustration", image: "/images/designs/art2.png" },
  { title: "Festaria IG Story", category: "Digital illustration", image: "/images/designs/art3.png" },
  { title: "Impreuna Proposal Cover", category: "Digital illustration", image: "/images/designs/art4.png" },
  { title: "Festaria IG Story", category: "Digital illustration", image: "/images/designs/art5.png" },
  { title: "Tenxi Poster", category: "Poster", image: "/images/designs/art6.png" },
  { title: "Proposal Background", category: "Digital illustration", image: "/images/designs/art7.png" },
  { title: "Arima Sketch", category: "Illustration", image: "/images/designs/art8.png" },
  { title: "colored Flower", category: "Illustration", image: "/images/designs/art9.png" },
  { title: "Pipe Cleaner Flower Bouquet", category: "Crafts", image: "/images/designs/art10.png" },
];


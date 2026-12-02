// Short sample video clips for some of the sample listings (public/videos/).
// Vendors add their own clips in "List your business" (Silver and Gold plans).
const G = (f) => `/images/gallery/${f}.jpg`

export const listingVideos = {
  // Azure Palms Beach Resort
  c8: [
    { src: '/videos/azure-palms-tour.mp4', poster: G('1596436889106-be35e843f974'), title: 'Resort walkthrough', duration: 8 },
    { src: '/videos/azure-palms-sunset.mp4', poster: '/images/banners/M001.jpg', title: 'Sunset beach ceremony', duration: 8 }
  ],
  // Candlelight Events
  c10: [
    { src: '/videos/candlelight-decor.mp4', poster: G('1513278974582-3e1b4a4fa21e'), title: 'Reception décor highlights', duration: 8 }
  ],
  // Golden Frame Films
  c11: [
    { src: '/videos/golden-frame-highlights.mp4', poster: '/images/banners/M007.jpg', title: 'Wedding highlights', duration: 8 },
    { src: '/videos/golden-frame-preshoot.mp4', poster: '/images/banners/M003.jpg', title: 'Pre-shoot teaser', duration: 8 }
  ],
  // Sweet Moments Cakes
  c12: [
    { src: '/videos/sweet-moments-cakes.mp4', poster: G('1535254973040-607b474cb50d'), title: 'Cake showcase', duration: 8 }
  ],
  // Ceylon Feast Caterers
  c18: [
    { src: '/videos/ceylon-feast-buffet.mp4', poster: G('1555244162-803834f70033'), title: 'Buffet spread', duration: 8 }
  ]
}

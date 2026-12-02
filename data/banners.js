// Wide banner photos (2000 × 624) used by the page-top banners on the
// catalog, category, sub-category and listing pages (public/images/banners/).
// `pos` keeps the couple in view when the photo is cropped on smaller screens.
export const bannerImages = [
  { src: '/images/banners/004.jpg', pos: '50% center', alt: 'Groom placing the ring on the bride’s finger' },
  { src: '/images/banners/M001.jpg', pos: '52% center', alt: 'Couple on a palm-lined Sri Lankan beach at sunset' },
  { src: '/images/banners/M003.jpg', pos: '58% center', alt: 'Couple holding hands in a field at sunset' },
  { src: '/images/banners/M007.jpg', pos: '52% center', alt: 'Bride in a red silk saree and groom with lotus garlands' }
]

// The banner photo for slide `i` (wraps around); `offset` lets each page start on a different photo.
export const bannerAt = (i, offset = 0) => {
  const n = bannerImages.length
  return bannerImages[(((i + offset) % n) + n) % n]
}

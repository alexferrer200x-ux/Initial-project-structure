import { Helmet } from 'react-helmet-async'

export default function SEO({ title, description, image, url, type = 'website' }) {
  const siteTitle = 'Curious Minds'
  const fullTitle = title ? `${title} | ${siteTitle}` : siteTitle
  const siteUrl = 'https://curious-minds01.vercel.app'
  const defaultImage = `${siteUrl}/lightbulb.png`

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={`${siteUrl}${url}`} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={`${siteUrl}${url}`} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image || defaultImage} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image || defaultImage} />
    </Helmet>
  )
}
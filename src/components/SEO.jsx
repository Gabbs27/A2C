import { Helmet } from 'react-helmet-async'
import { SITE_NAME } from '../lib/siteConfig'
import { SITE_URL } from '../lib/schema'

const DEFAULT_TITLE = `${SITE_NAME}: carros nuevos y usados en Santo Domingo`
const DEFAULT_DESC =
  'Carros nuevos y usados en Santo Domingo, con garantía y financiamiento. Mira el inventario, calcula tu cuota y escríbenos por WhatsApp.'
const DEFAULT_OG = '/og.jpg'

export default function SEO({
  title,
  description = DEFAULT_DESC,
  image = DEFAULT_OG,
  url,
  type = 'website',
  jsonLd,
  noIndex = false,
}) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : DEFAULT_TITLE
  const fullImage = image.startsWith('http') ? image : `${SITE_URL}${image}`
  const fullUrl = url ? `${SITE_URL}${url}` : null

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {/* Sin url (404, panel) no hay canónica: apuntaría a otra página */}
      {fullUrl && <link rel="canonical" href={fullUrl} />}
      {fullUrl && <meta property="og:url" content={fullUrl} />}
      {noIndex && <meta name="robots" content="noindex,nofollow" />}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={fullImage} />
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </Helmet>
  )
}

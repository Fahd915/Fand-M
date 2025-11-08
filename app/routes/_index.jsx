import {defer} from '@shopify/remix-oxygen';
import {Await, useLoaderData, Link} from '@remix-run/react';
import {Suspense} from 'react';
import {Image, Money} from '@shopify/hydrogen';

/**
 * @type {MetaFunction}
 */
export const meta = () => {
  return [
    {title: 'Tatouages Impermanents Style | Votre Expression Temporaire'},
    {name: 'description', content: 'Découvrez notre collection de tatouages impermanents élégants et tendance. Exprimez votre style sans engagement permanent.'}
  ];
};

/**
 * @param {LoaderFunctionArgs}
 */
export async function loader({context}) {
  const {storefront} = context;
  const {collections} = await storefront.query(FEATURED_COLLECTION_QUERY);
  const featuredCollection = collections.nodes[0];
  const recommendedProducts = storefront.query(RECOMMENDED_PRODUCTS_QUERY);

  return defer({featuredCollection, recommendedProducts});
}

export default function Homepage() {
  /** @type {LoaderReturnData} */
  const data = useLoaderData();
  return (
    <div className="home">
      <HeroSection />
      <FeaturesSection />
      <FeaturedCollection collection={data.featuredCollection} />
      <RecommendedProducts products={data.recommendedProducts} />
    </div>
  );
}

function HeroSection() {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <h1>Exprimez Votre Style Unique</h1>
        <p>
          Découvrez notre collection exclusive de tatouages impermanents. 
          L'art corporel sans engagement, pour changer de look au gré de vos envies.
        </p>
        <Link to="/collections" className="hero-cta">
          Découvrir la Collection
        </Link>
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section className="features-section">
      <h2 className="section-title">Pourquoi Choisir Nos Tatouages ?</h2>
      <p className="section-subtitle">
        Des designs uniques, une qualité premium, une application facile
      </p>
      <div className="features-grid">
        <div className="feature-card">
          <div className="feature-icon">✨</div>
          <h3>Designs Exclusifs</h3>
          <p>
            Des créations originales réalisées par des artistes talentueux. 
            Chaque design est unique et tendance.
          </p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">⏱️</div>
          <h3>Longue Durée</h3>
          <p>
            Nos tatouages tiennent jusqu'à 7-14 jours. 
            Résistants à l'eau et aux frottements quotidiens.
          </p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">🌿</div>
          <h3>100% Sûrs</h3>
          <p>
            Encres végétales, hypoallergéniques et testées dermatologiquement. 
            Sans danger pour votre peau.
          </p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">🎨</div>
          <h3>Application Facile</h3>
          <p>
            Pose en 30 secondes seulement. Instructions simples incluses 
            avec chaque tatouage.
          </p>
        </div>
      </div>
    </section>
  );
}

/**
 * @param {{
 *   collection: FeaturedCollectionFragment;
 * }}
 */
function FeaturedCollection({collection}) {
  if (!collection) return null;
  const image = collection?.image;
  return (
    <div style={{maxWidth: '1400px', margin: '0 auto', padding: '0 2rem 4rem'}}>
      <h2 className="section-title">Collection en Vedette</h2>
      <p className="section-subtitle">Explorez nos dernières créations</p>
      <Link
        className="featured-collection"
        to={`/collections/${collection.handle}`}
      >
        {image && (
          <div className="featured-collection-image">
            <Image data={image} sizes="100vw" />
          </div>
        )}
        <h1 style={{position: 'absolute', bottom: '2rem', left: '2rem', color: 'white', textShadow: '2px 2px 8px rgba(0,0,0,0.7)', margin: 0}}>
          {collection.title}
        </h1>
      </Link>
    </div>
  );
}

/**
 * @param {{
 *   products: Promise<RecommendedProductsQuery>;
 * }}
 */
function RecommendedProducts({products}) {
  return (
    <div className="recommended-products">
      <h2>Nos Tatouages Populaires</h2>
      <Suspense fallback={<div style={{textAlign: 'center', padding: '3rem'}}>Chargement...</div>}>
        <Await resolve={products}>
          {({products}) => (
            <div className="recommended-products-grid">
              {products.nodes.map((product) => (
                <Link
                  key={product.id}
                  className="recommended-product"
                  to={`/products/${product.handle}`}
                >
                  <Image
                    data={product.images.nodes[0]}
                    aspectRatio="1/1"
                    sizes="(min-width: 45em) 20vw, 50vw"
                  />
                  <h4>{product.title}</h4>
                  <small>
                    <Money data={product.priceRange.minVariantPrice} />
                  </small>
                </Link>
              ))}
            </div>
          )}
        </Await>
      </Suspense>
    </div>
  );
}

const FEATURED_COLLECTION_QUERY = `#graphql
  fragment FeaturedCollection on Collection {
    id
    title
    image {
      id
      url
      altText
      width
      height
    }
    handle
  }
  query FeaturedCollection($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    collections(first: 1, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        ...FeaturedCollection
      }
    }
  }
`;

const RECOMMENDED_PRODUCTS_QUERY = `#graphql
  fragment RecommendedProduct on Product {
    id
    title
    handle
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    images(first: 1) {
      nodes {
        id
        url
        altText
        width
        height
      }
    }
  }
  query RecommendedProducts ($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    products(first: 4, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        ...RecommendedProduct
      }
    }
  }
`;

/** @typedef {import('@shopify/remix-oxygen').LoaderFunctionArgs} LoaderFunctionArgs */
/** @template T @typedef {import('@remix-run/react').MetaFunction<T>} MetaFunction */
/** @typedef {import('storefrontapi.generated').FeaturedCollectionFragment} FeaturedCollectionFragment */
/** @typedef {import('storefrontapi.generated').RecommendedProductsQuery} RecommendedProductsQuery */
/** @typedef {import('@shopify/remix-oxygen').SerializeFrom<typeof loader>} LoaderReturnData */

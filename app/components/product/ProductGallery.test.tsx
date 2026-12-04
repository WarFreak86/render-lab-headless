import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {renderToStaticMarkup} from 'react-dom/server';
import {ProductGallery} from './ProductGallery';

vi.mock('@shopify/hydrogen', () => ({
  Image: ({
    alt,
    data,
    fetchPriority,
    loading,
  }: {
    alt: string;
    data: {url: string};
    fetchPriority?: string;
    loading?: string;
  }) => (
    <img
      alt={alt}
      data-fetchpriority={fetchPriority}
      data-loading={loading}
      src={data.url}
    />
  ),
}));

const images = [
  {id: 'one', url: '/one.jpg', altText: 'Front view', width: 800, height: 800},
  {id: 'two', url: '/two.jpg', altText: 'Detail view', width: 800, height: 800},
];

describe('ProductGallery', () => {
  it('switches materials by asset URL and falls back to artwork for missing media', () => {
    const metal = {id: 'source-metal', url: 'https://cdn.shopify.com/metal.png', altText: 'Metal', width: 800, height: 800};
    const canvas = {id: 'source-canvas', url: 'https://cdn.shopify.com/canvas.png', altText: 'Canvas', width: 800, height: 800};
    const gallery = [images[0], metal, canvas];
    const {container, rerender} = render(
      <ProductGallery images={gallery} selectedVariantImageId="variant-metal" selectedVariantImageUrl={metal.url + '?width=100'} title="Artwork" />,
    );
    const active = () => container.querySelector('.product-gallery__slide[data-active] img');
    expect(active()).toHaveAttribute('src', metal.url);
    rerender(<ProductGallery images={gallery} selectedVariantImageId="variant-canvas" selectedVariantImageUrl={canvas.url + '?height=100'} title="Artwork" />);
    expect(active()).toHaveAttribute('src', canvas.url);
    rerender(<ProductGallery images={gallery} selectedVariantImageId="missing" selectedVariantImageUrl="https://cdn.shopify.com/missing.png" title="Artwork" />);
    expect(active()).toHaveAttribute('src', images[0].url);
  });

  it('renders the linked variant image as active before hydration and prioritizes only visible initial images', () => {
    const gallery = [
      ...images,
      {id: 'three', url: '/three.jpg', altText: 'View 3', width: 800, height: 800},
      {id: 'four', url: '/four.jpg', altText: 'View 4', width: 800, height: 800},
      {id: 'five', url: '/five.jpg', altText: 'View 5', width: 800, height: 800},
    ];
    const element = document.createElement('div');
    element.innerHTML = renderToStaticMarkup(
      <ProductGallery images={gallery} initialVariantImageId="two" title="Artwork" />,
    );
    const activeImg = element.querySelector('.product-gallery__slide[data-active] img');
    const stageImgs = element.querySelectorAll('.product-gallery__slide img');
    const thumbImgs = element.querySelectorAll('.product-gallery__thumb img');
    expect(activeImg).toHaveAttribute('src', '/two.jpg');
    expect(activeImg).toHaveAttribute('data-loading', 'eager');
    expect(activeImg).toHaveAttribute('data-fetchpriority', 'high');
    expect(stageImgs[0]).toHaveAttribute('data-loading', 'lazy');
    expect(stageImgs[0]).not.toHaveAttribute('data-fetchpriority');
    expect(stageImgs).toHaveLength(5);
    expect(thumbImgs[0]).toHaveAttribute('data-loading', 'eager');
    expect(thumbImgs[4]).toHaveAttribute('data-loading', 'lazy');
  });

  it('changes the active media from an accessible thumbnail control', async () => {
    const user = userEvent.setup();
    render(<ProductGallery images={images} title="Artwork" />);

    const second = screen.getByRole('button', {name: 'View image 2 of 2'});
    expect(second).toHaveAttribute('aria-pressed', 'false');
    await user.click(second);
    expect(second).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('2 / 2')).toBeInTheDocument();
  });

  it('opens an accessible zoom dialog and supports next/previous controls', async () => {
    const user = userEvent.setup();
    render(<ProductGallery images={images} title="Artwork" />);
    await user.click(screen.getByRole('button', {name: 'Zoom image 1'}));

    expect(
      screen.getByRole('dialog', {name: /Artwork — image 1 of 2/}),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', {name: 'Next image'}));
    expect(
      screen.getByRole('dialog', {name: /Artwork — image 2 of 2/}),
    ).toBeInTheDocument();
  });

  it('renders a reserved fallback when product media is missing', () => {
    const {container} = render(
      <ProductGallery images={[]} presentation="apparel" title="Artwork" />,
    );
    expect(screen.getByText('Artwork preview unavailable')).toBeInTheDocument();
    expect(container.querySelector('.product-gallery--apparel')).toBeInTheDocument();
  });

  it('applies the drop apparel presentation without changing media controls', () => {
    const {container} = render(
      <ProductGallery images={images} presentation="drop" title="Hoodie" />,
    );
    expect(container.querySelector('.product-gallery--drop')).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'View image 2 of 2'})).toBeEnabled();
  });
});

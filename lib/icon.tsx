type IconName =
  | 'box-arrow-right' | 'cart' | 'cart-plus'
  | 'house' | 'grid' | 'geo-alt' | 'heart' | 'heart-fill' | 'instagram' | 'list' | 'search' | 'sliders'
  | 'trash' | 'x-lg' | 'zoom-in';

export function Icon({ name }: { name: IconName }) {
  return <span className={`shop-icon bi bi-${name}`} aria-hidden="true"/>;
}

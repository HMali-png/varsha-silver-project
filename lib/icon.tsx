type IconName =
  | 'box-arrow-right' | 'cart' | 'cart-plus'
  | 'house' | 'grid' | 'geo-alt' | 'heart' | 'heart-fill' | 'instagram' | 'list' | 'search' | 'sliders'
  | 'trash' | 'x-lg' | 'zoom-in';

export function Icon({ name }: { name: IconName }) {
  return <svg className={`shop-icon bi bi-${name}`} width="1em" height="1em" viewBox="0 0 16 16"
    fill="currentColor" focusable="false" aria-hidden="true"><use href={'/shop-icons.svg#'+name}/></svg>;
}

<script setup>
// El logo de la web: dos personas que se abrazan formando un corazón, y con las piernas cruzadas en una X
// (de ahí «Xuntinos»). Una figura es azul y la otra ocre, los colores de la paleta.
// Las piernas se dibujan siempre, también en tamaños pequeños (barra de navegación, pie, iconos):
// sin ellas no se ve la X.
// Es decorativo: el nombre siempre va escrito al lado.
</script>

<template>
  <svg
    viewBox="130 110 630 700"
    aria-hidden="true"
    focusable="false"
  >
    <!-- Cada persona va en su grupo, para poder moverlas por separado (por ejemplo, en la portada) -->
    <g class="logo-x__ocre">
      <circle cx="566" cy="190" r="68" fill="var(--color-accent)" />
      <path d="M 583 262 C 653 270 698 320 696 395 C 694 480 558 565 392 612 C 490 560 588 500 610 410 C 618 360 568 335 523 335 C 488 336 458 360 443 392 C 448 320 508 270 583 262 Z" fill="var(--color-accent)" />
      <path d="M 626 562 C 626 600 668 680 738 768 C 698 792 588 800 558 790 C 508 740 478 690 460 635 C 508 625 588 600 626 562 Z" fill="var(--color-accent)" />
    </g>
    <g class="logo-x__azul">
      <circle cx="322" cy="190" r="68" fill="var(--color-accent-dark)" />
      <path
        d="M 305 262 C 235 270 190 320 192 395 C 194 480 330 565 447 573 C 380 545 300 500 278 410 C 270 360 320 335 365 335 C 400 336 430 360 445 392 C 440 320 380 270 305 262 Z"
        fill="var(--color-accent-dark)"
        stroke="var(--logo-hueco, var(--color-white))"
        stroke-width="9"
        paint-order="stroke"
        stroke-linejoin="round"
      />
      <path d="M 262 562 C 262 600 220 680 150 768 C 190 792 300 800 330 790 C 380 740 410 690 428 635 C 380 625 300 600 262 562 Z" fill="var(--color-accent-dark)" />
    </g>
  </svg>
</template>

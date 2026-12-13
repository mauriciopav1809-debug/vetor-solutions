/** Config do Tailwind só para a página /diferreira/ (public/diferreira/). */
module.exports = {
  content: [
    './public/diferreira/index.html',
    './public/diferreira/*/index.html',
    './public/diferreira/*.js',
  ],
  theme: {
    extend: {
      colors: {
        creme: '#F8F4EE',
        cremeEscuro: '#EFE7DC',
        espresso: '#1E1512',
        torra: '#3B2820',
        // caramelo: usado como texto/fundo em superfícies claras (contraste AA no branco).
        caramelo: '#A55B29',
        carameloEscuro: '#7D4413',
        // carameloClaro: para texto e ícones sobre as superfícies escuras (espresso/torra).
        carameloClaro: '#D08A52',
        folha: '#4A5D4E',
        areia: '#E5DACB',
        cinzaQuente: '#6E5E55',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Fraunces', 'Georgia', 'serif'],
      },
    },
  },
};

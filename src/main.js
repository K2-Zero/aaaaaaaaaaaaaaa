import { createApp } from 'vue';
import App from './App.vue';
import DesignGallery from './DesignGallery.vue';
import './style.css';
import './design-gallery.css';

const params = new URLSearchParams(window.location.search);
const RootComponent = params.has('designs') ? DesignGallery : App;

createApp(RootComponent).mount('#app');

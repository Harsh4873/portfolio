import './style.css';
import { mountSwitcher } from '../shared';
import { mount } from './app';

mount(document.getElementById('app')!);
mountSwitcher('v1');

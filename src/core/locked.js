// Un module à part : ce qu'il fait doit être fini avant que les autres ne commencent.
import { greet, lock } from './lock.js';

lock();
greet();

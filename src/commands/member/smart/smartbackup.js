import { PREFIX } from '../../../config.js';
import { runSmart } from '../../../services/aethaelSmart.js';
export default { name: 'smartbackup', description: 'AETHAEL SMART: backup', commands: ['smartbackup'], usage: `${PREFIX}smartbackup`, /** @param {CommandHandleProps} props */ handle: async props => runSmart('backup', props) };

import { PREFIX } from '../../../config.js';
import { runBeyond } from '../../../services/aethaelBeyond.js';
export default { name: 'beyond-beyondcancelar', description: 'AETHAEL Beyond: beyondcancelar', commands: ['beyondcancelar'], usage: `${PREFIX}beyondcancelar`, /** @param {CommandHandleProps} props */ handle: async props => runBeyond('beyondcancelar',props) };

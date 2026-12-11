import { PREFIX } from '../../../config.js';
import { runBeyond } from '../../../services/aethaelBeyond.js';
export default { name: 'beyond-beyondresultado', description: 'AETHAEL Beyond: beyondresultado', commands: ['beyondresultado'], usage: `${PREFIX}beyondresultado`, /** @param {CommandHandleProps} props */ handle: async props => runBeyond('beyondresultado',props) };

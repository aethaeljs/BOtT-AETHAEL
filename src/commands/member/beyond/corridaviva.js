import { PREFIX } from '../../../config.js';
import { runBeyond } from '../../../services/aethaelBeyond.js';
export default { name: 'beyond-corridaviva', description: 'AETHAEL Beyond: corridaviva', commands: ['corridaviva'], usage: `${PREFIX}corridaviva`, /** @param {CommandHandleProps} props */ handle: async props => runBeyond('corridaviva',props) };

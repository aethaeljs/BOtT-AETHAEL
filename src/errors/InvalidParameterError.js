/**
 * Classe de erro customizada para
 * parâmetros inválidos.
 *
 * @author BOT・AETHAELメ
 */
export default class InvalidParameterError extends Error {
  constructor(message) {
    super(message);
    this.name = "InvalidParameterError";
  }
}

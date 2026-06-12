import EnvironmentHelper from "./EnvironmentHelper";
import AjaxHelper from "./AjaxHelper";

export default class TrackerHelper {

    static merchantApikey;
    static traceId;
    static kindId;

    /**
     * Summary. Configura valores que siempre se envia en peticion de trazado
     * 
     * @param {string} merchantApikey Identificador publico de integracion de comercio (Apikey)
     * @param {string} traceId Identificador de trazabilidad
     */
    static setup(merchantApikey, traceId) {
        this.merchantApikey = merchantApikey;
        this.traceId = traceId;
    }

    static setup2(kindId) {
        this.kindId = kindId;
    }

    /**
     * Summary. Envia eventos del SDK al tracker de EPAGO
     * 
     * Description. Permiten relacionar acciones o eventos en el front (navegador del comprador) con los intentos de pago, 
     * para lograr entendimiento de resultados de abandonos o fallas.
     * 
     * @param {string} eventCode Codigo que identifica al evento ocurrido y se va a notificar
     * @param {string} paymentAttemptId Identificador de intento de pago
     * @param {*} data Informacion adicional del evento en formato clave-valor (string/string)
     */
    static trackEvent(eventCode, paymentAttemptId, data) {
        this.generalTrack('SUCCESS', eventCode, paymentAttemptId, data);
    }

        /**
     * Summary. Envia eventos del SDK al tracker de EPAGO
     * 
     * Description. Permiten relacionar acciones o eventos en el front (navegador del comprador) con los intentos de pago, 
     * para lograr entendimiento de resultados de abandonos o fallas.
     * 
     * @param {string} type Tipo de evento
     * @param {string} eventCode Codigo que identifica al evento ocurrido y se va a notificar
     * @param {string} paymentAttemptId Identificador de intento de pago
     * @param {*} data Informacion adicional del evento en formato clave-valor (string/string)
     */
        static trackEventVariable(type, eventCode, paymentAttemptId, data) {
            this.generalTrack(type, eventCode, paymentAttemptId, data);
        }

        static trackEventVariable(type, eventCode, paymentAttemptId, data) {
            return this.generalTrack(type, eventCode, paymentAttemptId, data);
          }
        
          static generalTrack(successType, eventCode, paymentAttemptId, data) {
            if (!this.merchantApikey || !this.traceId) {
              console.warn('EPAGO Tracker: merchantApikey o traceId no están configurados. Llamar TrackerHelper.setup() primero.');
              return Promise.resolve();
            }
            const url = EnvironmentHelper.getEnv().baseServer + '/tracker/v1/track';
        
            const eventBody = {
              transactionId: this.traceId,
              source: 'SDK',
              kind: 'PAYMENT',
              kindId: paymentAttemptId || this.kindId,
              paymentAttemptId,
              type: successType,
              code: eventCode,
              data,
              currentTime: new Date().toJSON(),
            };
        
            const headers = {
              'transaction-id': this.traceId,
              'identifier': this.merchantApikey,
              'Content-Type': 'application/json',
            };
        
            if (typeof fetch !== 'undefined') {
              return fetch(url, {
                method: 'POST',
                headers,
                body: JSON.stringify(eventBody),
                keepalive: true, // ayuda a sobrevivir a unload/redirect
              }).then(response => {
                if (!response.ok) {
                  if (response.status === 403) {
                    console.warn('EPAGO Tracker: 403 Forbidden. Verificar que merchantApikey y traceId sean válidos para el ambiente.');
                  }
                  return Promise.resolve(); // no rechazamos para no romper el flujo
                }
                return response;
              }).catch(err => {
                try {
                  const maybePromise = AjaxHelper.request({
                    url,
                    method: 'POST',
                    headers,
                    contentType: 'application/json',
                    body: JSON.stringify(eventBody),
                    callback: function() {} // Callback vacío para evitar errores
                  });
                  return (maybePromise && typeof maybePromise.then === 'function')
                    ? maybePromise
                    : Promise.resolve();
                } catch (e) {
                  console.error('EPAGO Track fail (fallback)', e);
                  return Promise.resolve(); // no rechazamos para no romper el flujo
                }
              });
            }
        
            try {
              const maybePromise = AjaxHelper.request({
                url,
                method: 'POST',
                headers,
                contentType: 'application/json',
                body: JSON.stringify(eventBody),
                callback: function() {} // Callback vacío para evitar errores
              });
              return (maybePromise && typeof maybePromise.then === 'function')
                ? maybePromise
                : Promise.resolve();
            } catch (error) {
              console.error('EPAGO Track fail', error);
              return Promise.resolve();
            }
          }
        
          

}
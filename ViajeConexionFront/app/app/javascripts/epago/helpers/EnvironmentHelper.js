export default class EnvironmentHelper{
    
    static setEnv(env){
        var defaultEnvironment=ENVIRONMENTS['production'];
        var currentEnvironment=null;
        if(env){
            currentEnvironment=ENVIRONMENTS[env];
        }
        if(!currentEnvironment){
            currentEnvironment=defaultEnvironment;
        }
        CURRENT_ENVIRONMENT=currentEnvironment;
    }
    static getEnv(){
        return CURRENT_ENVIRONMENT;
    }
}
let CURRENT_ENVIRONMENT=null;
const ENVIRONMENTS={
    "local": {
        baseServer: 'http://localhost:3001',
        getEntitiesEndpoint: 'https://qas.api.epago.pe/entity-pa/operation/entities/',
        getOrdersEndpoint: 'https://qas.api.epago.pe/order-pa/operation/orders/',
        getLinksEndpoint: 'https://qas.api.epago.pe/orders/',
        getCustomerEndpoint: 'https://qas.api.epago.pe/customer-pa/operation/customers/', // ELIMINAR
        paymentEndpoint: 'https://qas.api.epago.pe/payment-pa/engine/',
        threedsToolsEndpoint: 'https://qas.api.epago.pe/authentications-pa/',
        gatewayKASHIO: 'https://cert-gateway.kashio.net/e/index.html?token=',
        gatewayPAGOEFECTIVO: 'https://pre1a.payment.pagoefectivo.pe/',
        cardinalLibrary: 'https://songbirdstag.cardinalcommerce.com/cardinalcruise/v1/songbird.js',    
        ibkLibrary: 'https://web-qa.digital.interbank.pe/bindings/js/ibk-sdk@0.0.1/sdk/slice-payment.js',
        walletEndpoint: 'https://qas.api.epago.pe/payment/wallet/',
        paymentV2Endpoint: 'https://qas.api.epago.pe/payment/v2/engine/',
    },
    "development":{
        baseServer: 'https://qas.api.epago.pe',
        getEntitiesEndpoint: 'https://qas.api.epago.pe/entity/operation/entities/',
        getOrdersEndpoint: 'https://qas.api.epago.pe/order/operation/orders/',
        getLinksEndpoint: 'https://qas.api.epago.pe/orders/',
        getCustomerEndpoint: 'https://qas.api.epago.pe/customer/operation/customers/',
        paymentEndpoint: 'https://qas.api.epago.pe/payment/engine/',
        threedsToolsEndpoint: 'https://qas.api.epago.pe/authentications/',
        gatewayKASHIO: 'https://cert-gateway.kashio.net/e/index.html?token=',
        gatewayPAGOEFECTIVO: 'https://pre1a.payment.pagoefectivo.pe/',
        cardinalLibrary: 'https://songbirdstag.cardinalcommerce.com/cardinalcruise/v1/songbird.js',    
        ibkLibrary: 'https://web-qa.digital.interbank.pe/bindings/js/ibk-sdk@0.0.1/sdk/slice-payment.js',
        walletEndpoint: 'https://qas.api.epago.pe/payment/wallet/',
        paymentV2Endpoint: 'https://qas.api.epago.pe/payment/v2/engine/',

    },
    "quality":{
        baseServer: 'https://qas.api.epago.pe',
        getEntitiesEndpoint: 'https://qas.api.epago.pe/entity-pa/operation/entities/',
        getOrdersEndpoint: 'https://qas.api.epago.pe/order-pa/operation/orders/',
        getLinksEndpoint: 'https://qas.api.epago.pe/orders/',
        getCustomerEndpoint: 'https://qas.api.epago.pe/customer-pa/operation/customers/',
        paymentEndpoint: 'https://qas.api.epago.pe/payment-pa/engine/',
        threedsToolsEndpoint: 'https://qas.api.epago.pe/authentications-pa/',
        gatewayKASHIO: 'https://cert-gateway.kashio.net/e/index.html?token=',
        gatewayPAGOEFECTIVO: 'https://pre1a.payment.pagoefectivo.pe/',
        cardinalLibrary: 'https://songbirdstag.cardinalcommerce.com/cardinalcruise/v1/songbird.js',    
        ibkLibrary: 'https://web-qa.digital.interbank.pe/bindings/js/ibk-sdk@0.0.1/sdk/slice-payment.js',
        walletEndpoint: 'https://qas.api.epago.pe/payment/wallet/',
        paymentV2Endpoint: 'https://qas.api.epago.pe/payment/v2/engine/',
    },
    "production":{
        baseServer: 'https://api.epago.pe',
        getEntitiesEndpoint: 'https://api.epago.pe/entity-pa/operation/entities/',
        getOrdersEndpoint: 'https://api.epago.pe/order-pa/operation/orders/',
        getLinksEndpoint: 'https://api.epago.pe/orders/',
        getCustomerEndpoint: 'https://api.epago.pe/customer-pa/operation/customers/',
        paymentEndpoint: 'https://api.epago.pe/payment-pa/engine/',
        threedsToolsEndpoint: 'https://api.epago.pe/authentications-pa/',
        gatewayKASHIO: 'https://cert-gateway.kashio.net/e/index.html?token=',
        gatewayPAGOEFECTIVO: 'https://pre1a.payment.pagoefectivo.pe/',
        cardinalLibrary: 'https://songbird.cardinalcommerce.com/edge/v1/songbird.js',
        ibkLibrary: 'https://uicomponent.interbank.pe/bindings/js/ibk-sdk@0.0.1/sdk/slice-payment.js',
        walletEndpoint: 'https://api.epago.pe/payment/wallet/',
        paymentV2Endpoint: 'https://api.epago.pe/payment/v2/engine/',
    }
};
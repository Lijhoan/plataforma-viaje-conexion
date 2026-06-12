import ErrorHelper from "../helpers/ErrorHelper";
import PaymentExpirationType from "./PaymentExpirationType";

export default class PaymentSettingsType{
    constructor(config){
        this.initBasicFieldsValues(config);
    }
    initBasicFieldsValues(config){
        if(config.language){
            this.language=config.language;
        }else{
            throw ErrorHelper.getErrorMessage('ERROR.SETTINGS.LANGUAGE-REQUIRED');
        }
        if(config.businessService){
            this.businessService=config.businessService;
        }else{
            throw ErrorHelper.getErrorMessage('ERROR.SETTINGS.BUSSINESS-SERVICE-REQUIRED');
        }
        if(config.brands){
            if(!Array.isArray(config.brands)){
                throw ErrorHelper.getErrorMessage('ERROR.SETTINGS.BRANDS-MUST-ARRAY');
            }
            if(config.brands.length==0){
                throw ErrorHelper.getErrorMessage('ERROR.SETTINGS.BRANDS-MUST-NOT-EMPTY');
            }
            this.brands=config.brands;
        }else{
            throw ErrorHelper.getErrorMessage('ERROR.SETTINGS.BRANDS-REQUIRED');
        }
        if(config.expiration){
            this.expiration=new PaymentExpirationType(config.expiration, 'optional');
        }
        if(config.paymentMethods){
            if(!Array.isArray(config.paymentMethods)){
                throw ErrorHelper.getErrorMessage('ERROR.SETTINGS.PAYMENTMETHODS-MUST-ARRAY');
            }
            // if(config.paymentMethods.length==0){
            //     throw ErrorHelper.getErrorMessage('ERROR.SETTINGS.PAYMENTMETHODS-MUST-NOT-EMPTY');
            // }
            this.paymentMethods=config.paymentMethods;
        }//else{
        //     throw ErrorHelper.getErrorMessage('ERROR.SETTINGS.PAYMENTMETHODS-REQUIRED');
        // }
        if(config.alwaysTokenizable !== undefined){
            this.alwaysTokenizable=config.alwaysTokenizable;
        }
    }
}
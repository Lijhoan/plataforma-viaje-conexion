import ErrorHelper from "../helpers/ErrorHelper";

export default class PaymentAddressType{
    constructor(config){
        this.initBasicFieldsValues(config);
    }
    initBasicFieldsValues(config){
        if(config.country){
            this.country=config.country;
        }else{
            throw ErrorHelper.getErrorMessage('ERROR.ADDRESS.COUNTRY-REQUIRED');
        }
        if(config.levels){
            if(!Array.isArray(config.levels)){
                throw ErrorHelper.getErrorMessage('ERROR.ADDRESS.LEVELS-MUST-ARRAY');
            }
            this.levels=config.levels;
        }else{
            throw ErrorHelper.getErrorMessage('ERROR.ADDRESS.LEVELS-REQUIRED');
        }
        if(config.line1){
            this.line1=config.line1;
        }
        if(config.line2){
            this.line2=config.line2;
        }
        if(config.zip){
            this.zip=config.zip;
        }

    }
}
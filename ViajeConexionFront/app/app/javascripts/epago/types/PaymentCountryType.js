import ErrorHelper from "../helpers/ErrorHelper";

export default class PaymentCountryType{

    constructor(config){
        this.initBasicFieldsValues(config);
    }
    initBasicFieldsValues(config){
        if(config.code){
            this.code=config.code;
        }else{
            throw ErrorHelper.getErrorMessage('ERROR.COUNTRY.CODE-REQUIRED');
        }

        if(config.number){
            this.number=config.number;
        }

        if(config.name){
            this.name=config.name;
        }
    }
}
import ErrorHelper from "../helpers/ErrorHelper";

export default class PaymentTaxType{
    constructor(config){
        this.initBasicFieldsValues(config);
    }
    initBasicFieldsValues(config){
        if(config.name){
            this.name=config.name;
        }else{
            throw ErrorHelper.getErrorMessage('ERROR.TAX.NAME-REQUIRED');
        }
        if(config.amount){
            this.amount=config.amount;
        }else{
            throw ErrorHelper.getErrorMessage('ERROR.TAX.AMOUNT-REQUIRED');
        }
    }
}
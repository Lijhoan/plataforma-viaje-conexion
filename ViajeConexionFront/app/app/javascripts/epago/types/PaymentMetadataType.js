import ErrorHelper from "../helpers/ErrorHelper";

export default class PaymentMetadataType{
    constructor(config){
        this.initBasicFieldsValues(config);
    }
    initBasicFieldsValues(config){
        if(config.name){
            this.name=config.name;
        }else{
            throw ErrorHelper.getErrorMessage('ERROR.METADATA.NAME-REQUIRED');
        }
        if(config.value){
            this.value=config.value;
        }else{
            throw ErrorHelper.getErrorMessage('ERROR.METADATA.VALUE-REQUIRED');
        }
    }
}
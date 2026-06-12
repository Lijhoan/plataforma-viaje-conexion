import ErrorHelper from "../helpers/ErrorHelper";

export default class PaymentFeaturesType{
    constructor(config){
        if(config.registerFrequent===true){
            this.registerFrequent=config.registerFrequent;
        }
        if(config.readonlyFields){
            if(!Array.isArray(config.readonlyFields)){
                throw ErrorHelper.getErrorMessage('ERROR.FEATURES.READONLYFIELDS-MUST-ARRAY');
            }
            this.readonlyFields=config.readonlyFields;
        }
    }
}
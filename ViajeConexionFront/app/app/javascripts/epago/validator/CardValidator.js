export default class CardValidator {
    constructor(options) {
        var card,
            card_type,
            j,
            len,
            ref,
            me = this;
        me.card_types = CARD_TYPES;
        if (options == null) {
            options = {};
        }
        if (options.accept == null) {
            options.accept = (function () {
                var j,
                    len,
                    results;
                results = [];
                for (j = 0, len = me.card_types.length; j < len; j++) {
                    card = me.card_types[j];
                    results.push(card.code);
                }
                return results;
            })();
        }
        ref = options.accept;
        for (j = 0, len = ref.length; j < len; j++) {
            card_type = ref[j];
            if (me.indexOf.call((function () {
                var k, len1, results;
                results = [];
                for (k = 0, len1 = me.card_types.length; k < len1; k++) {
                    card = me.card_types[k];
                    results.push(card.code);
                }
                return results;
            })(), card_type) < 0) {
                throw Error("Credit card type '" + card_type + "' is not supported");
            }
        }
        this.options = options;
    }
    static getCardTypes(codes){
        if(!codes){
            return CARD_TYPES;
        }else{
            var cardTypes=[];
            for(var i=0;i<CARD_TYPES.length;i++){
                var cardTypeItem=CARD_TYPES[i];
                for(var j=0;j<codes.length;j++){
                    var codeItem=codes[j];
                    if(cardTypeItem.code===codeItem){
                        cardTypes.push(cardTypeItem);
                        break;
                    }
                }   
            }
            return cardTypes;
        }
    }
    indexOf() {
        return [].indexOf || function (item) {
            for (var i = 0, l = this.length; i < l; i++) {
                if (i in this && this[i] === item)
                    return i;
            }
            return -1;
        };
    }

    get_card_type(number) {
        var k,
            len1,
            r,
            ref1,
            me = this,
            card,
            card_type;

        ref1 = (function () {
            var l,
                len1,
                ref2,
                results;
            results = [];
            len1 = me.card_types.length;
            for (l = 0; l < len1; l++) {
                card = me.card_types[l];
                ref2 = card.code;
                if (ref2 = card.code, me.options.accept.indexOf(ref2) >= 0) {
                    results.push(card);
                }
            }
            return results;
        })();
        for (k = 0, len1 = ref1.length; k < len1; k++) {
            card_type = ref1[k];
            r = Range.rangeWithString(card_type.range);
            if (r.match(number)) {
                return card_type;
            }
        }
        return null;
    }

    get_possible_card_type(number) {
        var k,
            len1,
            possibleValues = [],
            _possibleValues = {},
            me = this,
            i;
        var validCards = (function () {
            var l,
                len1,
                ref1,
                validCardsList;
            validCardsList = [];
            len1 = me.card_types.length;
            for (l = 0; l < len1; l++) {
                var currentCard = me.card_types[l];
                if (ref1 = currentCard.code, me.options.accept.indexOf(ref1) >= 0) {
                    validCardsList.push(currentCard);
                }
            }
            return validCardsList;
        })();
        for (k = 0, len1 = validCards.length; k < len1; k++) {
            var current_card_type = validCards[k];
            var cardTypeRanges = current_card_type.range.split(',');
            var posibleValue = null;
            for (i = 0; i < cardTypeRanges.length; i++) {
                var cardTypeRange = cardTypeRanges[i];
                if (cardTypeRange.indexOf(number) == 0) {
                    posibleValue = current_card_type.code;
                }
            }
            if (posibleValue) {
                _possibleValues[posibleValue] = posibleValue;

            }
        }
        for (var _possibleValue in _possibleValues) {
            possibleValues.push(_possibleValue);
        }
        return possibleValues;
    }
    is_valid_luhn(number) {
        var digit,
            k,
            len1,
            n,
            ref1,
            sum;
        sum = 0;
        ref1 = number.split('').reverse();
        for (n = k = 0, len1 = ref1.length; k < len1; n = ++k) {
            digit = ref1[n];
            digit = +digit;
            if (n % 2) {
                digit *= 2;
                if (digit < 10) {
                    sum += digit;
                } else {
                    sum += digit - 9;
                }
            } else {
                sum += digit;
            }
        }
        return sum % 10 === 0;
    }
    is_valid_length(number, card_type) {
        var ref1,
            me = this;
        ref1 = number.length;
        return card_type.valid_length.indexOf(ref1) >= 0;
    }

    validate_number(number) {
        var me = this,
            cardNumber = me.normalize(number);

        var length_valid,
            luhn_valid;
        var card_type = me.get_card_type(cardNumber);
        var possible_card_type = me.get_possible_card_type(cardNumber);
        luhn_valid = false;
        length_valid = false;
        if (card_type != null) {
            luhn_valid = me.is_valid_luhn(cardNumber);
            length_valid = me.is_valid_length(cardNumber, card_type);
        }
        return {
            card_type: card_type,
            valid: luhn_valid && length_valid,
            luhn_valid: luhn_valid,
            possible_card_type: possible_card_type,
            length_valid: length_valid
        };
    }
    normalize(number) {
        return number.replace(/[ -]/g, '');
    };
}
class Trie {
    constructor() {
        this.trie = {};
    }
    push(value) {
        var charData,
            i,
            j,
            len,
            obj,
            ref,
            results,
            me = this;
        value = value.toString();
        obj = me.trie;
        ref = value.split('');
        results = [];
        for (i = j = 0, len = ref.length; j < len; i = ++j) {
            charData = ref[i];
            if (obj[charData] == null) {
                if (i === (value.length - 1)) {
                    obj[charData] = null;
                } else {
                    obj[charData] = {};
                }
            }
            results.push(obj = obj[charData]);
        }
        return results;
    }
    find(value) {
        var charData,
            i,
            j,
            len,
            obj,
            ref,
            me = this;
        value = value.toString();
        obj = me.trie;
        ref = value.split('');
        for (i = j = 0, len = ref.length; j < len; i = ++j) {
            charData = ref[i];
            if (obj.hasOwnProperty(charData)) {
                if (obj[charData] === null) {
                    return true;
                }
            } else {
                return false;
            }
            obj = obj[charData];
        }
    }
}

class Range {
    constructor(trie1) {
        this.trie = trie1;
        if (this.trie.constructor !== Trie) {
            throw Error('Range constructor requires a Trie parameter');
        }
    }
    static rangeWithString(ranges) {
        var j,
            k,
            len,
            n,
            r,
            range,
            ref,
            ref1,
            trie,
            me = this;
        if (typeof ranges !== 'string') {
            throw Error('rangeWithString requires a string parameter');
        }
        ranges = ranges.replace(/ /g, '');
        ranges = ranges.split(',');
        trie = new Trie();
        for (j = 0, len = ranges.length; j < len; j++) {
            range = ranges[j];
            if (r = range.match(/^(\d+)-(\d+)$/)) {
                for (n = k = ref = r[1], ref1 = r[2]; ref <= ref1 ? k <= ref1 : k >= ref1; n = ref <= ref1 ? ++k : --k) {
                    trie.push(n);
                }
            } else if (range.match(/^\d+$/)) {
                trie.push(range);
            } else {
                throw Error("Invalid range '" + r + "'");
            }
        }
        return new Range(trie);
    }
    match(number) {
        return this.trie.find(number);
    };

}

const CARD_TYPES = [
    {
        name: 'amex',
        code: 'AMEX',
        range: '34,37',
        valid_length: [15],
        max_length: 17,
        security_max_length: 4,
        format: 'xxxx xxxxxxx xxxx'
    }, {
        name: 'banco_ripley',
        code: 'BCRI',
        range: '96041, 960430,525474,542020,450000,542070,450007,525435,450034,450035,521398,530280',
        valid_length: [16],
        max_length: 19,
        security_max_length: 3,
        format: 'xxxx xxxx xxxx xxxx'
    }, {
        name: 'tarjeta_ripley',
        code: 'TJRI',
        range: '96041, 960430',
        valid_length: [16],
        max_length: 19,
        security_max_length: 3,
        format: 'xxxx xxxx xxxx xxxx'
    }, {
        name: 'diners_club_international',
        code: 'DINC',
        range: '36',
        valid_length: [14],
        max_length: 17,
        security_max_length: 3,
        format: 'xxxx xxxx xxxx xx'
    }, {
        name: 'visa_electron',
        code: 'VISA',
        range: '4026, 417500, 4508, 4844, 4913, 4917',
        valid_length: [16],
        max_length: 19,
        security_max_length: 3,
        format: 'xxxx xxxx xxxx xxxx'
    }, {
        name: 'visa',
        code: 'VISA',
        range: '4',
        valid_length: [13, 14, 15, 16, 17, 18, 19],
        max_length: 19,
        security_max_length: 3,
        format: 'xxxx xxxx xxxx xxxx'
    }, {
        name: 'mastercard',
        range: '51-55,2221-2720',
        code: 'MSCD',
        valid_length: [16],
        max_length: 19,
        security_max_length: 3,
        format: 'xxxx xxxx xxxx xxxx'
    }, {
        name: 'maestro',
        range: '50, 56-69',
        code: 'MSCD',
        valid_length: [12, 13, 14, 15, 16, 17, 18, 19],
        max_length: 19,
        security_max_length: 3,
        format: 'xxxx xxxx xxxx xxxx'
    }
]
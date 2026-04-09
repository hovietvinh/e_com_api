import { Throttle } from "@nestjs/throttler"

export const StrictThrottle = ()=>{
    return Throttle({
            default:{
                ttl:100000,
                limit:3
            }
    })
}

export const ModerateThrottle = ()=>{
    return Throttle({
            default:{
                ttl:60000,
                limit:5
            }
    })
    
}

export const RelaxeThrottle = ()=>{
    return Throttle({
            default:{
                ttl:60000,
                limit:20
            }
    })
}

